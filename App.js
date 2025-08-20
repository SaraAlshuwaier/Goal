import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Button,
  Alert,
  Image,
} from "react-native";
import { StatusBar } from "expo-status-bar";

import GoalItem from "./components/GoalItem";
import GoalInput from "./components/GoalInput";

const App = () => {
  const [modalIsVisible, setModalIsVisible] = useState(false);
  const [courseGoals, setCourseGoals] = useState([]);
  const [selectedGoal, setSelectedGoal] = useState(null);

  const API_URL = "http://10.0.2.2:5000/goals";

  useEffect(() => {
    async function fetchGoals() {
      try {
        const response = await fetch(API_URL);
        const data = await response.json();
        setCourseGoals(data);
      } catch (err) {
        Alert.alert("Error", "Failed to fetch goals from server.");
        console.log(err);
      }
    }
    fetchGoals();
  }, []);

  function startAddGoalHandler() {
    setSelectedGoal(null);
    setModalIsVisible(true);
  }

  function endAddGoalHandler() {
    setModalIsVisible(false);
  }

  async function addOrUpdateGoalHandler(enteredGoalText) {
    if (selectedGoal) {
      try {
        const response = await fetch(`${API_URL}/${selectedGoal.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: enteredGoalText }),
        });
        // const newGoal = await response.json();
        const updatedGoal = await response.json();
        setCourseGoals((current) =>
          current.map((goal) =>
            goal.id === selectedGoal.id ? updatedGoal : goal
          )
        );
        setSelectedGoal(null);
        endAddGoalHandler();
      } catch (err) {
        console.error("Error Updating goal:", err);
      }
    } else {
      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: enteredGoalText }),
        });
        const newGoal = await response.json();
        setCourseGoals((current) => [...current, newGoal]);
        endAddGoalHandler();
      } catch (err) {
        console.log("Error adding goal:", err);
      }
    }
  }
  async function deleteGoalHandler(id) {
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      setCourseGoals((currentCourseGoals) => {
        return currentCourseGoals.filter((goal) => goal.id != id);
      });
    } catch (err) {
      Alert.alert("Error", "Failed to delete goal.");
      console.error("Error deleting goal:", err);
    }
  }

  function editGoalHandler(id) {
    const goalToEdit = courseGoals.find((g) => g.id === id);
    setSelectedGoal(goalToEdit);
    setModalIsVisible(true);
  }

  return (
    <>
      <StatusBar style="light" />
      <View style={styles.appContainer}>
        <Button
          title="Add New Goal"
          color="#5e0acc"
          onPress={startAddGoalHandler}
        />
        <GoalInput
          visible={modalIsVisible}
          onSaveGoal={addOrUpdateGoalHandler}
          onCancel={endAddGoalHandler}
          goalToEdit={selectedGoal}
        />
        <View style={styles.goalsContainer}>
          <FlatList
            ListEmptyComponent={
              <View style={styles.emptyListContainerStyles}>
                <Image
                  style={styles.image}
                  source={require("./assets/images/goal.png")}
                />

                <Text style={styles.noCurrentGoalsText}>
                  There are no current goals.
                </Text>
                <Text style={styles.noCurrentGoalsText}>
                  Please add new goals!
                </Text>
              </View>
            }
            data={courseGoals}
            renderItem={(itemData) => {
              return (
                <GoalItem
                  text={itemData.item.text}
                  id={itemData.item.id}
                  onDeleteItem={deleteGoalHandler}
                  onEditItem={editGoalHandler}
                />
              );
            }}
            keyExtractor={(item, index) => {
              return item.id;
            }}
            alwaysBounceVertical={false}
          />
        </View>
      </View>
    </>
  );
};

export default App;
const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    paddingTop: 50,
    paddingHorizontal: 16,
    backgroundColor: "#1e085a",
    gap: 10,
  },
  goalsContainer: {
    flex: 9,
  },
  emptyListContainerStyles: {
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
  },
  image: {
    width: 200,
    height: 200,
    margin: 20,
    marginTop: 250,
  },
  noCurrentGoalsText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "white",
    textAlign: "center",
  },
});
