import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  ScrollView,
  FlatList,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import {
  getWeather,
  getForecast,
  getWeatherByCoords,
  getForecastByCoords,
} from "../services/weatherApi";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";

const getWeatherGradient = (weatherCondition, isDay = true) => {
  if (!weatherCondition) return ["#4c669f", "#3b5998", "#192f6a"]; // Default

  const condition = weatherCondition.toLowerCase();

  if (condition.includes("clear")) {
    return isDay ? ["#56CCF2", "#2F80ED"] : ["#0f2027", "#203a43", "#2c5364"];
  } else if (condition.includes("cloud")) {
    return isDay ? ["#bdc3c7", "#2c3e50"] : ["#232526", "#414345"];
  } else if (condition.includes("rain") || condition.includes("drizzle")) {
    return ["#373B44", "#4286f4"];
  } else if (condition.includes("thunderstorm")) {
    return ["#141E30", "#243B55"];
  } else if (condition.includes("snow")) {
    return ["#83a4d4", "#b6fbff"];
  } else {
    return ["#4c669f", "#3b5998", "#192f6a"];
  }
};

const HomeScreen = () => {
  const { theme } = useTheme();
  const [city, setCity] = useState("London");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [selectedForecast, setSelectedForecast] = useState(null);

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError(null);
    setSelectedForecast(null); // Reset selection on new search
    try {
      const [weatherData, forecastData] = await Promise.all([
        getWeather(cityName),
        getForecast(cityName),
      ]);
      setWeather(weatherData);

      // Process forecast data to get one reading per day (e.g., noon)
      const dailyForecast = forecastData.list.filter((item) =>
        item.dt_txt.includes("12:00:00")
      );
      setForecast(dailyForecast);
    } catch (err) {
      setError("Could not fetch weather. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByLocation = async () => {
    setLoading(true);
    setError(null);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Permission to access location was denied");
        fetchWeather("London"); // Fallback
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      const [weatherData, forecastData] = await Promise.all([
        getWeatherByCoords(latitude, longitude),
        getForecastByCoords(latitude, longitude),
      ]);

      setWeather(weatherData);
      setCity(weatherData.name); // Update city name

      const dailyForecast = forecastData.list.filter((item) =>
        item.dt_txt.includes("12:00:00")
      );
      setForecast(dailyForecast);
    } catch (err) {
      setError("Could not fetch weather by location.");
      fetchWeather("London"); // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeatherByLocation();
  }, []);

  const handleSearch = () => {
    if (searchText.trim()) {
      setCity(searchText);
      fetchWeather(searchText);
      setSearchText("");
    }
  };

  const activeWeather = selectedForecast
    ? { ...selectedForecast, name: weather.name, sys: weather.sys }
    : weather;

  const gradientColors = activeWeather
    ? getWeatherGradient(
        activeWeather.weather[0].main,
        activeWeather.weather[0].icon.includes("d")
      )
    : ["#4c669f", "#3b5998", "#192f6a"];

  const handleForecastPress = (item) => {
    if (selectedForecast && selectedForecast.dt === item.dt) {
      setSelectedForecast(null); // Deselect if already selected
    } else {
      setSelectedForecast(item);
    }
  };

  const renderForecastItem = ({ item }) => {
    const date = new Date(item.dt * 1000);
    const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
    const isSelected = selectedForecast && selectedForecast.dt === item.dt;

    return (
      <TouchableOpacity
        onPress={() => handleForecastPress(item)}
        style={[
          styles.forecastItem,
          isSelected && {
            backgroundColor: "rgba(255,255,255,0.3)",
            borderColor: "#fff",
            borderWidth: 1,
          },
        ]}
      >
        <Text style={styles.forecastDay}>{dayName}</Text>
        <Image
          style={styles.forecastIcon}
          source={{
            uri: `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`,
          }}
        />
        <Text style={styles.forecastTemp}>{Math.round(item.main.temp)}°</Text>
      </TouchableOpacity>
    );
  };

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.searchContainer}>
          <TextInput
            style={[
              styles.input,
              {
                color: "#fff",
                borderColor: "rgba(255,255,255,0.5)",
                backgroundColor: "rgba(255,255,255,0.2)",
              },
            ]}
            placeholder="Search city..."
            placeholderTextColor="rgba(255,255,255,0.7)"
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity
            onPress={handleSearch}
            style={[
              styles.searchButton,
              { backgroundColor: "rgba(255,255,255,0.3)" },
            ]}
          >
            <Ionicons name="search" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {loading && <ActivityIndicator size="large" color="#fff" />}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={[styles.errorText, { color: "#ffcccc" }]}>
              {error}
            </Text>
          </View>
        )}

        {!loading && activeWeather && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 40 }}
          >
            <View style={styles.weatherContainer}>
              <Text style={[styles.cityName, { color: "#fff" }]}>
                {activeWeather.name}, {activeWeather.sys.country}
              </Text>
              <Text style={{ color: "#ddd", fontSize: 16, marginBottom: 5 }}>
                {selectedForecast
                  ? new Date(activeWeather.dt * 1000).toLocaleDateString(
                      "en-US",
                      { weekday: "long", month: "short", day: "numeric" }
                    )
                  : "Current Weather"}
              </Text>
              <Image
                style={styles.icon}
                source={{
                  uri: `https://openweathermap.org/img/wn/${activeWeather.weather[0].icon}@4x.png`,
                }}
              />
              <Text style={[styles.temp, { color: "#fff" }]}>
                {Math.round(activeWeather.main.temp)}°C
              </Text>
              <Text style={[styles.description, { color: "#eee" }]}>
                {activeWeather.weather[0].description}
              </Text>

              <View
                style={[
                  styles.detailsContainer,
                  { backgroundColor: "rgba(0,0,0,0.3)" },
                ]}
              >
                <View style={styles.detailItem}>
                  <Ionicons name="water-outline" size={24} color="#fff" />
                  <Text style={[styles.detailText, { color: "#fff" }]}>
                    {activeWeather.main.humidity}%
                  </Text>
                  <Text style={[styles.detailLabel, { color: "#ddd" }]}>
                    Humidity
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="speedometer-outline" size={24} color="#fff" />
                  <Text style={[styles.detailText, { color: "#fff" }]}>
                    {activeWeather.main.pressure} hPa
                  </Text>
                  <Text style={[styles.detailLabel, { color: "#ddd" }]}>
                    Pressure
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="navigate-outline" size={24} color="#fff" />
                  <Text style={[styles.detailText, { color: "#fff" }]}>
                    {activeWeather.wind.speed} m/s
                  </Text>
                  <Text style={[styles.detailLabel, { color: "#ddd" }]}>
                    Wind
                  </Text>
                </View>
              </View>

              {forecast.length > 0 && (
                <View style={styles.forecastContainer}>
                  <Text style={styles.forecastTitle}>5-Day Forecast</Text>
                  <FlatList
                    data={forecast}
                    renderItem={renderForecastItem}
                    keyExtractor={(item) => item.dt.toString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.forecastList}
                  />
                </View>
              )}
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    padding: 15,
    paddingBottom: -20,
  },
  searchContainer: {
    flexDirection: "row",
    marginBottom: 20,
  },
  input: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  searchButton: {
    width: 50,
    height: 50,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  weatherContainer: {
    alignItems: "center",
    marginTop: 10,
    paddingBottom: 20,
  },
  cityName: {
    fontSize: 32,
    fontWeight: "bold",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  icon: {
    width: 150,
    height: 150,
  },
  temp: {
    fontSize: 64,
    fontWeight: "bold",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  description: {
    fontSize: 24,
    textTransform: "capitalize",
    marginBottom: 30,
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  detailsContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    padding: 20,
    borderRadius: 20,
    marginBottom: 30,
  },
  detailItem: {
    alignItems: "center",
  },
  detailText: {
    fontSize: 18,
    fontWeight: "600",
    marginTop: 5,
  },
  detailLabel: {
    fontSize: 14,
    marginTop: 2,
  },
  forecastContainer: {
    width: "100%",
    backgroundColor: "rgba(0,0,0,0.2)",
    borderRadius: 20,
    padding: 20,
  },
  forecastTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 15,
  },
  forecastList: {
    paddingRight: 20,
  },
  forecastItem: {
    alignItems: "center",
    marginRight: 20,
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 10,
    borderRadius: 15,
    width: 80,
  },
  forecastDay: {
    color: "#fff",
    fontWeight: "600",
    marginBottom: 5,
  },
  forecastIcon: {
    width: 50,
    height: 50,
  },
  forecastTemp: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  errorContainer: {
    alignItems: "center",
    marginTop: 20,
  },
  errorText: {
    fontSize: 18,
  },
});

export default HomeScreen;
