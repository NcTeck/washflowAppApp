import React from "react";
import { createStackNavigator } from "@react-navigation/stack";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import DashboardScreen from "../screens/DashboardScreen";
import CreateEmployeeScreen from "../screens/CreateEmployeeScreen";
import NewCarScreen from "../screens/NewCarScreen";

const Stack = createStackNavigator();

export default function StackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={DashboardScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="CreateEmployee" component={CreateEmployeeScreen} />
<Stack.Screen name="NewCar" component={NewCarScreen} />

    </Stack.Navigator>
  );
}
