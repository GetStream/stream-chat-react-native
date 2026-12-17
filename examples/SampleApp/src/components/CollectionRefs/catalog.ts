/**
 * The collections the sample app offers in the composer. They must exist in the app, created
 * server side without a `user_id`, or a message referencing them is rejected.
 */
export type CollectionCatalogEntry = {
  ref: string;
  label: string;
};

export const COLLECTION_CATALOG: { section: string; entries: CollectionCatalogEntry[] }[] = [
  {
    section: 'Movies',
    entries: [
      { label: 'Dune', ref: 'movies:dune' },
      { label: 'Alien', ref: 'movies:alien' },
      { label: 'Amélie', ref: 'movies:amelie' },
      { label: 'Heat', ref: 'movies:heat' },
      { label: 'Spirited Away', ref: 'movies:spirited_away' },
      { label: 'Parasite', ref: 'movies:parasite' },
    ],
  },
  {
    section: 'Restaurants',
    entries: [
      { label: 'Noma', ref: 'restaurants:noma' },
      { label: 'Septime', ref: 'restaurants:septime' },
      { label: 'Sushi Saito', ref: 'restaurants:sushi_saito' },
      { label: 'Pujol', ref: 'restaurants:pujol' },
      { label: 'St. John', ref: 'restaurants:st_john' },
      { label: 'Skopje Kebapci', ref: 'restaurants:skopje_kebab' },
    ],
  },
];

const LABELS = new Map(
  COLLECTION_CATALOG.flatMap(({ entries }) => entries.map(({ label, ref }) => [ref, label])),
);

export const collectionRefLabel = (ref: string) => LABELS.get(ref) ?? ref;
