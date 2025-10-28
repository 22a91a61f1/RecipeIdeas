import { useState } from "react";
import axios from "axios";

export default function App() {
  const [query, setQuery] = useState("");
  const [recipes, setRecipes] = useState([]);
  const [error, setError] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const fetchRecipes = async () => {
    if (!query.trim()) return;
    setError("");
    setRecipes([]);
    setSelectedRecipe(null);

    try {
      const response = await axios.get(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`
      );

      if (!response.data.meals) {
        const firstWord = query.split(" ")[0];
        const altResponse = await axios.get(
          `https://www.themealdb.com/api/json/v1/1/search.php?s=${firstWord}`
        );

        if (!altResponse.data.meals) {
          setError(`No recipes found for "${query}". Try another dish.`);
          return;
        }

        setRecipes(altResponse.data.meals);
        setError(`No exact match for "${query}", but here are some related dishes 🍗`);
        return;
      }

      const filtered = response.data.meals.filter((meal) =>
        meal.strMeal.toLowerCase().includes(query.toLowerCase())
      );

      setRecipes(filtered.length > 0 ? filtered : response.data.meals);
    } catch (err) {
      setError("Something went wrong. Please try again later.");
    }
  };

  const getIngredients = (meal) => {
    let ingredients = [];
    for (let i = 1; i <= 20; i++) {
      const ingredient = meal[`strIngredient${i}`];
      const measure = meal[`strMeasure${i}`];
      if (ingredient && ingredient.trim() !== "") {
        ingredients.push(`${ingredient} - ${measure}`);
      }
    }
    return ingredients;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-orange-100 to-yellow-200 p-6 text-center">
      <h1 className="text-5xl font-extrabold text-orange-600 mb-8 animate-bounce drop-shadow-lg">
        🍝 Recipe Ideas
      </h1>

      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        <input
          type="text"
          placeholder="Search for a dish..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="p-3 border border-orange-400 rounded-lg w-72 shadow-md focus:ring-2 focus:ring-orange-400 outline-none"
        />
        <button
          onClick={fetchRecipes}
          className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 transition-transform transform hover:scale-105 shadow-md"
        >
          Search
        </button>
      </div>

      {error && (
        <p className="text-red-600 mb-6 font-semibold bg-red-50 px-4 py-2 rounded-lg shadow-sm">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 w-full max-w-6xl">
        {recipes.map((recipe, index) => (
          <div
            key={recipe.idMeal}
            className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-transform transform hover:-translate-y-2 hover:scale-105 cursor-pointer overflow-hidden animate-fadeIn"
            style={{ animationDelay: `${index * 0.1}s` }}
            onClick={() => setSelectedRecipe(recipe)}
          >
            <img
              src={recipe.strMealThumb}
              alt={recipe.strMeal}
              className="rounded-t-2xl w-full h-48 object-cover"
            />
            <div className="p-4">
              <h3 className="text-xl font-bold text-gray-800 mb-1">
                {recipe.strMeal}
              </h3>
              <p className="text-sm text-gray-600">
                {recipe.strArea} • {recipe.strCategory}
              </p>
            </div>
          </div>
        ))}
      </div>

      {selectedRecipe && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full relative shadow-2xl overflow-y-auto max-h-[90vh] animate-fadeIn">
            <button
              onClick={() => setSelectedRecipe(null)}
              className="absolute top-3 right-3 text-gray-600 hover:text-black text-xl"
            >
              ✖
            </button>
            <h2 className="text-3xl font-bold mb-3 text-orange-600">
              {selectedRecipe.strMeal}
            </h2>
            <img
              src={selectedRecipe.strMealThumb}
              alt={selectedRecipe.strMeal}
              className="rounded-lg mb-4"
            />
            <h3 className="font-semibold mb-2 text-lg">🧂 Ingredients</h3>
            <ul className="list-disc list-inside text-gray-700 mb-4 text-left">
              {getIngredients(selectedRecipe).map((ing, index) => (
                <li key={index}>{ing}</li>
              ))}
            </ul>
            <h3 className="font-semibold mb-2 text-lg">👨‍🍳 Instructions</h3>
            <p className="text-gray-700 whitespace-pre-line leading-relaxed text-left">
              {selectedRecipe.strInstructions}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
