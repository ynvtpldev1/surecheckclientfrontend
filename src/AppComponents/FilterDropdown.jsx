import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Button,
  Checkbox,
  FormControlLabel,
  Menu,
  List,
  ListItem,
  Collapse,
  Typography,
  Box,
  IconButton,
} from '@mui/material';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ExpandLess from '@mui/icons-material/ExpandLess';
import FilterList from '@mui/icons-material/FilterList';
import CheckCircle from '@mui/icons-material/CheckCircle';
import axios from 'axios';
import AuthService from '../AppComponents/AuthService';

const { companyName: defaultCompanyName, userLevel, description: userPermissionDescription } = AuthService.getUserDetails();
const userName = AuthService.getUsername();
const apiUrl = import.meta.env.VITE_API_URL;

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

  data?.forEach(({ region, state, city, storeID, floor, gate }) => {
    if (!regionMap.has(region)) {
      const newRegion = { id: region, label: region, states: [] };
      regionMap.set(region, newRegion);
      transformed.company.regions.push(newRegion);
    }

    const regionObj = regionMap.get(region);

    if (!stateMap.has(state)) {
      const newState = { id: state, label: state, cities: [] };
      stateMap.set(state, newState);
      regionObj.states.push(newState);
    }

    const stateObj = stateMap.get(state);

    if (!cityMap.has(city)) {
      const newCity = { id: city, label: city, stores: [] };
      cityMap.set(city, newCity);
      stateObj.cities.push(newCity);
    }

    const cityObj = cityMap.get(city);

    if (!storeMap.has(storeID)) {
      // Initially set `storeID` for backend logic
      const newStore = { id: storeID, label: storeID, floors: [] };
      storeMap.set(storeID, newStore);
      cityObj.stores.push(newStore);
    }

    const storeObj = storeMap.get(storeID);
    storeObj.floors.push({ id: `${floor}-${gate}`, label: `Floor ${floor} - Gate ${gate}` });
  });

  return transformed;
};



function DropDownFilter({ onSave }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [openItems, setOpenItems] = useState({});
  const [sampleData, setSampleData] = useState({ company: { regions: [] } });
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch the overall structure data (regions, states, etc.)
        const response1 = await axios.get(`${apiUrl}/DashboardClient/GetClientLevel`, {
          params: { companyName: defaultCompanyName, userLevel, userID: userName },
        });
        const structuredData = transformData(response1.data);
  
        // Fetch the store details (second API)
        const response2 = await axios.get(
          `${apiUrl}/StoreMaster/GetStoreByCompanyName/${defaultCompanyName}`
        );
        const storeDetails = response2.data;
  
        // Merge store details into structuredData
        const enrichedData = structuredData;
        storeDetails.forEach(({ storeID, storeName }) => {
          enrichedData.company?.regions?.forEach((region) => {
            region.states?.forEach((state) => {
              state.cities?.forEach((city) => {
                city.stores?.forEach((store) => {
                  if (store.id === storeID) {
                    store.label = storeName; // Use `storeName` as the display label
                  }
                });
              });
            });
          });
        });
  
        setSampleData(enrichedData);
      } catch (error) {
        setError('Error fetching data. Please try again later.');
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, []);
  
  

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const updateSelections = useCallback((items, isChecked, newOptions) => {
    items.forEach((item) => {
      newOptions[item.id] = isChecked;
      if (item.states) {
        updateSelections(item.states, isChecked, newOptions);
      } else if (item.cities) {
        updateSelections(item.cities, isChecked, newOptions);
      } else if (item.localities) {
        updateSelections(item.localities, isChecked, newOptions);
      } else if (item.stores) {
        updateSelections(item.stores, isChecked, newOptions);
      } else if (item.floors) {
        updateSelections(item.floors, isChecked, newOptions);
      }
    });
  }, []);

  const handleCheckboxChange = useCallback((event) => {
    const { name, checked } = event.target;

    setSelectedOptions((prevOptions) => {
      const newOptions = { ...prevOptions, [name]: checked };
      const findItem = (data, itemId) => {
        for (let item of data) {
          if (item.id === itemId) {
            return item;
          }
          if (item.states) {
            const found = findItem(item.states, itemId);
            if (found) return found;
          }
          if (item.cities) {
            const found = findItem(item.cities, itemId);
            if (found) return found;
          }
          if (item.stores) {
            const found = findItem(item.stores, itemId);
            if (found) return found;
          }
          if (item.floors) {
            const found = findItem(item.floors, itemId);
            if (found) return found;
          }
        }
        return null;
      };

      const item = findItem(sampleData.company.regions, name);
      if (item) {
        updateSelections([item], checked, newOptions);
      }

      return newOptions;
    });
  }, [sampleData, updateSelections]);

  const handleToggleItem = useCallback((id) => {
    setOpenItems((prevItems) => ({
      ...prevItems,
      [id]: !prevItems[id],
    }));
  }, []);

  const getSelectedData = useCallback(() => {
    const selectedRegions = [];
    const selectedStates = [];
    const selectedCities = [];
    const selectedLocalities = [];
    const selectedStores = [];
    const selectedFloors = [];

    const traverse = (items, parentSelected) => {
      items.forEach((item) => {
        const isSelected = selectedOptions[item.id] || parentSelected;

        if (isSelected || !parentSelected) {
          if (item.states) {
            if (isSelected) selectedRegions.push(item.id);
            traverse(item.states, isSelected);
          } else if (item.cities) {
            if (isSelected) selectedStates.push(item.id);
            traverse(item.cities, isSelected);
          } else if (item.localities) {
            if (isSelected) selectedCities.push(item.id);
            traverse(item.localities, isSelected);
          } else if (item.stores) {
            if (isSelected) selectedLocalities.push(item.id);
            traverse(item.stores, isSelected);
          } else if (item.floors) {
            if (isSelected) selectedStores.push(item.id);
            item.floors.forEach((floor) => {
              if (selectedOptions[floor.id]) selectedFloors.push(floor.id);
            });
          }
        }
      });
    };

    traverse(sampleData.company.regions, false);

    return {
      selectedRegions,
      selectedStates,
      selectedCities,
      selectedLocalities,
      selectedStores,
      selectedFloors,
    };
  }, [sampleData, selectedOptions]);

  const handleSave = () => {
    const selectedData = getSelectedData();
    onSave(selectedData);
  };

  const filterDataByUserLevel = (data, level, userPermissionDescription) => {
    if (!Array.isArray(data.company?.regions)) {
      console.error('Data is not an array:', data.company?.regions);
      return [];
    }
  
    switch (level) {
      case 'countryHead':
        return data;
      case 'regionalHead':
        return {
          ...data,
          company: {
            regions: data?.company?.regions?.filter((region) => region.id === userPermissionDescription),
          },
        };
      case 'stateHead':
        return {
          ...data,
          company: {
            regions: data.company.regions.map((region) => ({
              ...region,
              states: region?.states?.filter((state) => state.id === userPermissionDescription),
            })),
          },
        };
      case 'cityHead':
        const [firstValue, secondValue] = userPermissionDescription.split("'-'").map((val) => val.trim());
        return {
          ...data,
          company: {
            regions: data.company.regions.map((region) => ({
              ...region,
              states: region?.states?.map((state) => ({
                ...state,
                cities: state?.cities?.filter((city) => state.id === firstValue && city.id === secondValue),
              })),
            })),
          },
        };
      case 'storeHead':
        return {
          ...data,
          company: {
            regions: data.company.regions.map((region) => ({
              ...region,
              states: region?.states?.map((state) => ({
                ...state,
                cities: state?.cities?.map((city) => ({
                  ...city,
                  stores: city?.stores?.filter((store) => store.id === userPermissionDescription),
                })),
              })),
            })),
          },
        };
      default:
        return data;
    }
  };


  

  const filteredData = useMemo(() => filterDataByUserLevel(sampleData, userLevel, userPermissionDescription), [sampleData, userLevel, userPermissionDescription]);


  return (
    <Box sx={{ mt: 1, ml: 2 }}>
      <Button
        variant="contained"
        endIcon={<FilterList />}
        onClick={handleClick}
        sx={{
          backgroundColor: 'linear-gradient(45deg, #2193b0 30%, #6dd5ed 80%)',
          borderRadius: '20px',
          textTransform: 'none',
          fontSize: '13px',
          padding: '1px 1px',
          minWidth: '200px',
        }}
        aria-label="Open Filter"
      >
        {defaultCompanyName}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{
          style: {
            maxHeight: 500,
            width: '280px',
            borderRadius: '10px',
            boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.6)',
            background: 'linear-gradient(45deg, #2193b1 1000%, #6dd5ed 100%)',
            color: '#fff',
          },
        }}
      >
        <Box sx={{ p: 1 }}>
          {error ? (
            <Typography variant="body2" sx={{ color: '#ff6b6b' }}>
              {error}
            </Typography>
          ) : (
            <List>
  {filteredData.company?.regions?.map((region) => (
    <div key={region.id}>
      <ListItem button onClick={() => handleToggleItem(region.id)} sx={{ py: 0.25 }}>
        <FormControlLabel
          control={
            <Checkbox
              checked={selectedOptions[region.id] || false}
              onChange={handleCheckboxChange}
              name={region.id}
              sx={{
                color: '#fff',
                '&.Mui-checked': {
                  color: '#fff',
                },
              }}
            />
          }
          label={<Typography sx={{ fontSize: '13px' }}>{region.label}</Typography>}
        />
        {openItems[region.id] ? <ExpandLess /> : <ExpandMore />}
      </ListItem>
      <Collapse in={openItems[region.id]} timeout="auto" unmountOnExit>
        <List component="div" disablePadding>
          {region.states?.map((state) => (
            <div key={state.id}>
              <ListItem button onClick={() => handleToggleItem(state.id)} sx={{ pl: 3, py: 0.5 }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selectedOptions[state.id] || false}
                      onChange={handleCheckboxChange}
                      name={state.id}
                      sx={{
                        color: '#fff',
                        '&.Mui-checked': {
                          color: '#fff',
                        },
                      }}
                    />
                  }
                  label={<Typography sx={{ fontSize: '13px' }}>{state.label}</Typography>}
                />
                {openItems[state.id] ? <ExpandLess /> : <ExpandMore />}
              </ListItem>
              <Collapse in={openItems[state.id]} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {state.cities?.map((city) => (
                    <div key={city.id}>
                      <ListItem button onClick={() => handleToggleItem(city.id)} sx={{ pl: 4, py: 0.25 }}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={selectedOptions[city.id] || false}
                              onChange={handleCheckboxChange}
                              name={city.id}
                              sx={{
                                color: '#fff',
                                '&.Mui-checked': {
                                  color: '#fff',
                                },
                              }}
                            />
                          }
                          label={<Typography sx={{ fontSize: '13px' }}>{city.label}</Typography>}
                        />
                        {openItems[city.id] ? <ExpandLess /> : <ExpandMore />}
                      </ListItem>
                      <Collapse in={openItems[city.id]} timeout="auto" unmountOnExit>
                        <List component="div" disablePadding>
                          {city.stores?.map((store) => (
                            <div key={store.id}>
                              <ListItem button onClick={() => handleToggleItem(store.id)} sx={{ pl: 6, py: 0.25 }}>
                                <FormControlLabel
                                  control={
                                    <Checkbox
                                      checked={selectedOptions[store.id] || false}
                                      onChange={handleCheckboxChange}
                                      name={store.id}
                                      sx={{
                                        color: '#fff',
                                        '&.Mui-checked': {
                                          color: '#fff',
                                        },
                                      }}
                                    />
                                  }
                                  label={<Typography sx={{ fontSize: '13px' }}>{store.label}</Typography>}
                                />
                                {openItems[store.id] ? <ExpandLess /> : <ExpandMore />}
                              </ListItem>
                              <Collapse in={openItems[store.id]} timeout="auto" unmountOnExit>
                                <List component="div" disablePadding>
                                  {store.floors?.map((floor) => (
                                    <ListItem key={floor.id} sx={{ pl: 8, py: 0.25 }}>
                                      <FormControlLabel
                                        control={
                                          <Checkbox
                                            checked={selectedOptions[floor.id] || false}
                                            onChange={handleCheckboxChange}
                                            name={floor.id}
                                            sx={{
                                              color: '#fff',
                                              '&.Mui-checked': {
                                                color: '#fff',
                                              },
                                            }}
                                          />
                                        }
                                        label={<Typography variant="body2" sx={{ fontSize: '13px' }}>{floor.label}</Typography>}
                                      />
                                    </ListItem>
                                  ))}
                                </List>
                              </Collapse>
                            </div>
                          ))}
                        </List>
                      </Collapse>
                    </div>
                  ))}
                </List>
              </Collapse>
            </div>
          ))}
        </List>
      </Collapse>
    </div>
  ))}
</List>

          )}
        </Box>
      </Menu>
      <IconButton
        color="primary"
        onClick={handleSave}
        sx={{
          mt: 2,
          backgroundColor: 'linear-gradient(45deg, #ff6b6b 30%, #f06595 80%)',
          '&:hover': {
            backgroundColor: 'linear-gradient(45deg, #ff6b6b 30%, #f06595 70%)',
          },
          borderRadius: '50%',
          textTransform: 'none',
          fontSize: '16px',
          padding: '6px',
        }}
        aria-label="Save Selection"
      >
        <CheckCircle sx={{ color: '#fff', fontSize: '32px' }} />
      </IconButton>
    </Box>
  );
}

export default DropDownFilter;
