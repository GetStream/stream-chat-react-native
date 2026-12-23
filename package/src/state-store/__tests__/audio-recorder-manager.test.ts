import type { AudioReturnType, RecordingStatus } from '../../native';
import { NativeHandlers } from '../../native';
import { AudioRecorderManager } from '../audio-recorder-manager';

const createDeferred = <T>() => {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, reject, resolve };
};

const getMockRecording = () =>
  ({
    getStatusAsync: jest.fn(),
    getURI: jest.fn(),
    pauseAsync: jest.fn(),
    recording: 'recording-id',
    setProgressUpdateInterval: jest.fn(),
    stopAndUnloadAsync: jest.fn(),
  }) as const;

describe('AudioRecorderManager race conditions', () => {
  const originalAudioHandler = NativeHandlers.Audio;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    NativeHandlers.Audio = originalAudioHandler;
  });

  it('keeps initial recorder state', () => {
    const manager = new AudioRecorderManager();
    expect(manager.state.getLatestValue()).toEqual({
      duration: 0,
      isStarting: false,
      micLocked: false,
      recording: undefined,
      status: 'idle',
      waveformData: [],
    });
  });

  it('starts successfully and transitions to recording only after native start resolves', async () => {
    const recording = getMockRecording();
    const startRecording = jest.fn().mockResolvedValue({
      accessGranted: true,
      recording,
    } satisfies AudioReturnType);
    const stopRecording = jest.fn().mockResolvedValue(undefined);

    NativeHandlers.Audio = {
      audioRecordingConfiguration: {},
      startRecording,
      stopRecording,
    };

    const manager = new AudioRecorderManager();
    const startPromise = manager.startRecording();

    expect(manager.state.getLatestValue().isStarting).toBe(true);
    await startPromise;

    const latest = manager.state.getLatestValue();
    expect(latest.isStarting).toBe(false);
    expect(latest.status).toBe('recording');
    expect(latest.recording).toBe(recording);
    expect(recording.setProgressUpdateInterval).toHaveBeenCalledWith(expect.any(Number));
  });

  it('stops during in-flight start and does not enter recording when start resolves', async () => {
    const recording = getMockRecording();
    const deferred = createDeferred<AudioReturnType>();
    const startRecording = jest.fn().mockImplementation(() => deferred.promise);
    const stopRecording = jest.fn().mockResolvedValue(undefined);

    NativeHandlers.Audio = {
      audioRecordingConfiguration: {},
      startRecording,
      stopRecording,
    };

    const manager = new AudioRecorderManager();
    const startPromise = manager.startRecording();

    expect(manager.state.getLatestValue().isStarting).toBe(true);

    await manager.stopRecording();
    expect(manager.state.getLatestValue()).toEqual({
      duration: 0,
      isStarting: false,
      micLocked: false,
      recording: undefined,
      status: 'idle',
      waveformData: [],
    });

    deferred.resolve({ accessGranted: true, recording });
    await startPromise;

    expect(stopRecording).toHaveBeenCalledTimes(1);
    expect(manager.state.getLatestValue().status).toBe('idle');
    expect(manager.state.getLatestValue().recording).toBeUndefined();
  });

  it('does not call native stop after pending stop if start resolves without access', async () => {
    const deferred = createDeferred<AudioReturnType>();
    const startRecording = jest.fn().mockImplementation(() => deferred.promise);
    const stopRecording = jest.fn().mockResolvedValue(undefined);

    NativeHandlers.Audio = {
      audioRecordingConfiguration: {},
      startRecording,
      stopRecording,
    };

    const manager = new AudioRecorderManager();
    const startPromise = manager.startRecording();
    await manager.stopRecording();

    deferred.resolve({ accessGranted: false, recording: undefined });
    await startPromise;

    expect(stopRecording).not.toHaveBeenCalled();
    expect(manager.state.getLatestValue().status).toBe('idle');
  });

  it('resets state when native start throws', async () => {
    const startRecording = jest.fn().mockRejectedValue(new Error('start failed'));
    const stopRecording = jest.fn().mockResolvedValue(undefined);

    NativeHandlers.Audio = {
      audioRecordingConfiguration: {},
      startRecording,
      stopRecording,
    };

    const manager = new AudioRecorderManager();
    const result = await manager.startRecording();

    expect(result).toBe(false);
    expect(manager.state.getLatestValue()).toEqual({
      duration: 0,
      isStarting: false,
      micLocked: false,
      recording: undefined,
      status: 'idle',
      waveformData: [],
    });
  });

  it('does not let stale start completion overwrite newer recording session', async () => {
    const recording1 = getMockRecording();
    const recording2 = getMockRecording();
    const deferred1 = createDeferred<AudioReturnType>();
    const deferred2 = createDeferred<AudioReturnType>();

    const startRecording = jest
      .fn()
      .mockImplementationOnce(() => deferred1.promise)
      .mockImplementationOnce(() => deferred2.promise);
    const stopRecording = jest.fn().mockResolvedValue(undefined);

    NativeHandlers.Audio = {
      audioRecordingConfiguration: {},
      startRecording,
      stopRecording,
    };

    const manager = new AudioRecorderManager();
    const firstStart = manager.startRecording();
    await manager.stopRecording();
    const secondStart = manager.startRecording();

    deferred1.resolve({ accessGranted: true, recording: recording1 });
    await firstStart;

    // First (stale) completion should not put stale recording into state.
    expect(manager.state.getLatestValue().recording).toBeUndefined();
    expect(manager.state.getLatestValue().status).toBe('idle');

    deferred2.resolve({ accessGranted: true, recording: recording2 });
    await secondStart;

    expect(manager.state.getLatestValue().recording).toBe(recording2);
    expect(manager.state.getLatestValue().status).toBe('recording');
  });

  it('stopRecording with delete clears state instead of setting stopped', async () => {
    const recording = getMockRecording();
    const startRecording = jest.fn().mockResolvedValue({
      accessGranted: true,
      recording,
    } satisfies AudioReturnType);
    const stopRecording = jest.fn().mockResolvedValue(undefined);

    NativeHandlers.Audio = {
      audioRecordingConfiguration: {},
      startRecording,
      stopRecording,
    };

    const manager = new AudioRecorderManager();
    await manager.startRecording();
    await manager.stopRecording(true);

    expect(manager.state.getLatestValue()).toEqual({
      duration: 0,
      isStarting: false,
      micLocked: false,
      recording: undefined,
      status: 'idle',
      waveformData: [],
    });
  });
});

describe('AudioRecorderManager pause and resume', () => {
  const originalAudioHandler = NativeHandlers.Audio;

  afterEach(() => {
    NativeHandlers.Audio = originalAudioHandler;
  });

  const setup = async (handlers: Partial<NonNullable<typeof NativeHandlers.Audio>> = {}) => {
    let onStatusUpdate: ((status: RecordingStatus) => void) | undefined;
    const audio = {
      audioRecordingConfiguration: {},
      pauseRecording: jest.fn().mockResolvedValue(undefined),
      resumeRecording: jest.fn().mockResolvedValue(undefined),
      startRecording: jest.fn().mockImplementation((_options, callback) => {
        onStatusUpdate = callback;
        return Promise.resolve({ accessGranted: true, recording: getMockRecording() });
      }),
      stopRecording: jest.fn().mockResolvedValue(undefined),
      ...handlers,
    };
    NativeHandlers.Audio = audio;
    const manager = new AudioRecorderManager();
    await manager.startRecording();
    return {
      audio,
      manager,
      sendStatus: (status: Partial<RecordingStatus>) =>
        onStatusUpdate?.({
          currentMetering: -30,
          currentPosition: 0,
          ...status,
        } as RecordingStatus),
    };
  };

  it('pauses and resumes a recording', async () => {
    const { audio, manager } = await setup();

    await manager.pauseRecording();
    expect(audio.pauseRecording).toHaveBeenCalledTimes(1);
    expect(manager.state.getLatestValue().status).toBe('paused');

    await manager.resumeRecording();
    expect(audio.resumeRecording).toHaveBeenCalledTimes(1);
    expect(manager.state.getLatestValue().status).toBe('recording');
  });

  it('ignores status updates while paused', async () => {
    const { manager, sendStatus } = await setup();

    sendStatus({ currentPosition: 1000 });
    await manager.pauseRecording();
    sendStatus({ currentPosition: 1000 });
    sendStatus({ currentPosition: 1000 });

    expect(manager.state.getLatestValue().duration).toBe(1000);
    expect(manager.state.getLatestValue().waveformData).toHaveLength(1);

    await manager.resumeRecording();
    sendStatus({ currentPosition: 1100 });

    expect(manager.state.getLatestValue().duration).toBe(1100);
    expect(manager.state.getLatestValue().waveformData).toHaveLength(2);
  });

  it('stays recording when the native pause fails', async () => {
    const { manager } = await setup({
      pauseRecording: jest.fn().mockRejectedValue(new Error('not recording')),
    });

    await manager.pauseRecording();

    expect(manager.state.getLatestValue().status).toBe('recording');
  });

  it('stays paused when the native resume fails', async () => {
    const { manager } = await setup({
      resumeRecording: jest.fn().mockRejectedValue(new Error('already recording')),
    });

    await manager.pauseRecording();
    await manager.resumeRecording();

    expect(manager.state.getLatestValue().status).toBe('paused');
  });

  it('does nothing when the audio library cannot pause', async () => {
    const { manager } = await setup({ pauseRecording: undefined, resumeRecording: undefined });

    await manager.pauseRecording();

    expect(manager.state.getLatestValue().status).toBe('recording');
  });

  it('stops the native recorder when a paused recording is stopped', async () => {
    const { audio, manager } = await setup();

    await manager.pauseRecording();
    await manager.stopRecording();

    expect(audio.stopRecording).toHaveBeenCalledTimes(1);
    expect(manager.state.getLatestValue().status).toBe('stopped');
  });

  it('stops the native recorder when a paused recording is deleted', async () => {
    const { audio, manager } = await setup();

    await manager.pauseRecording();
    await manager.stopRecording(true);

    expect(audio.stopRecording).toHaveBeenCalledTimes(1);
    expect(manager.state.getLatestValue().status).toBe('idle');
  });
});
