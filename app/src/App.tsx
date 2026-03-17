import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { useAuthStore } from './store';

import { LoginScreen } from './screens/LoginScreen';
import { MenuScreen } from './screens/MenuScreen';
import { CartScreen } from './screens/CartScreen';
import { OrderStatusScreen } from './screens/OrderStatusScreen';
import { AdminScreen } from './screens/AdminScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const ClientTabs = () => (
  <Tab.Navigator>
    <Tab.Screen 
      name="Menu" 
      component={MenuScreen}
      options={{ title: 'Menu' }}
    />
    <Tab.Screen 
      name="Cart" 
      component={CartScreen}
      options={{ title: 'Cart' }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  const { user, loadFromStorage } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
  }, []);

  return (
    <Stack.Navigator>
      {!user ? (
        <Stack.Screen 
          name="Login" 
          component={LoginScreen}
          options={{ headerShown: false }}
        />
      ) : user.role === 'ADMIN' ? (
        <>
          <Stack.Screen 
            name="Admin" 
            component={AdminScreen}
            options={{ title: 'Orders Management' }}
          />
          <Stack.Screen 
            name="OrderStatus" 
            component={OrderStatusScreen}
            options={{ title: 'Order Status' }}
          />
        </>
      ) : (
        <>
          <Stack.Screen 
            name="Client" 
            component={ClientTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen 
            name="OrderStatus" 
            component={OrderStatusScreen}
            options={{ title: 'Order Status' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
};

export default function App() {
  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}
