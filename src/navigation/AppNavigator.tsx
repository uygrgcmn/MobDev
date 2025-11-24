import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import ProductsScreen from "../screens/ProductListScreen";
import AddProductScreen from "../screens/AddProductScreen";
import SuppliersScreen from "../screens/SuppliersScreen";
import ReportsScreen from "../screens/ReportsScreen";
import NotificationsScreen from "../screens/NotificationsScreen";
import ScannerScreen from "../screens/ScannerScreen";
import StockTransactionScreen from "../screens/StockTransactionScreen";
import UsersScreen from "../screens/UserManagementScreen"; // varsa / eklenecek

import { useAuth } from "../context/AuthContext";
import { useAccess } from "../hooks/useAccess";

const Stack = createNativeStackNavigator();

function UsersGuard({ navigation }: any) {
  const { user } = useAuth();
  const { can } = useAccess();
  React.useEffect(() => {
    if (!can("users:manage")) {
      navigation.replace("Home", { denied: "users" });
    }
  }, [user?.role]);
  return <UsersScreen />;
}

export default function AppNavigator() {
  const { user } = useAuth();
  const { can } = useAccess();

  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName={user ? "Home" : "Login"} screenOptions={{ headerShown: false }}>
        {!user && (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}

        {user && (
          <>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Products" component={ProductsScreen} />
            <Stack.Screen name="AddProduct" component={AddProductScreen} />
            <Stack.Screen name="Suppliers" component={SuppliersScreen} />
            <Stack.Screen name="Reports" component={ReportsScreen} />
            <Stack.Screen name="Notifications" component={NotificationsScreen} />
            <Stack.Screen name="StockTransaction" component={StockTransactionScreen} />
            <Stack.Screen name="Scanner" component={ScannerScreen} options={{ headerShown: false }} />
            {can("users:manage") && (
              <Stack.Screen name="Users" component={UsersGuard} />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
