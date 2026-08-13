const transformData = (data) => {
 const transformed = {
  company: {
   regions: [],
  },
 };

 const regionMap = new Map();
 const stateMap = new Map();
 const cityMap = new Map();
 const storeMap = new Map();

 data.forEach((item) => {
  const { region, state, city, storeID, deviceId } = item;

  if (!regionMap.has(region)) {
   const newRegion = { id: region, label: region, states: [] };
   regionMap.set(region, newRegion);
   transformed.company.regions.push(newRegion);
  }

  if (!stateMap.has(state)) {
   const newState = { id: state, label: state, cities: [] };
   stateMap.set(state, newState);
   regionMap.get(region).states.push(newState);
  }

  if (!cityMap.has(city)) {
   const newCity = { id: city, label: city, stores: [] };
   cityMap.set(city, newCity);
   stateMap.get(state).cities.push(newCity);
  }

  if (!storeMap.has(storeID)) {
   const newStore = { id: storeID, label: storeID, devices: [] };
   storeMap.set(storeID, newStore);
   cityMap.get(city).stores.push(newStore);
  }

  storeMap.get(storeID).devices.push({ id: deviceId, label: deviceId });
 });

 return transformed;
};
