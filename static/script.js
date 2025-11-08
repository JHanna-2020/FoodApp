document.addEventListener('DOMContentLoaded', function() {

    // --- YOUR EXISTING CODE (for adding ingredients) ---
    const inputField = document.getElementById('ingredientInput');
    const addButton = document.getElementById('addButton');
    const list = document.getElementById('ingredientsList');

    function addIngredient() {
        const ingredientText = inputField.value.trim();
        if (ingredientText !== '') {
            const newListItem = document.createElement('li');
            newListItem.textContent = ingredientText;
            list.appendChild(newListItem);
            inputField.value = '';
            inputField.focus();
        }
    }

    addButton.addEventListener('click', addIngredient);
    inputField.addEventListener('keydown', function(event) {
        if (event.key === 'Enter') {
            event.preventDefault();
            addIngredient();
        }
    });

    // --- UPDATED API CODE ---

    const findButton = document.getElementById('findButton');
    const recipeListDiv = document.getElementById('recipeList');

    // The API KEY IS GONE! It's now safe in Python.

    // Main function to find recipes
    async function findRecipes() {
        const ingredients = [];
        const listItems = list.querySelectorAll('li');

        listItems.forEach(function(item) {
            ingredients.push(item.textContent);
        });

        if (ingredients.length === 0) {
            alert('Please add some ingredients to your list first!');
            return;
        }

        const ingredientString = ingredients.join(',');

        // === CHANGED ===
        // We now call our *own* server route /api/find-recipes
        const apiUrl = `/api/find-recipes?ingredients=${ingredientString}`;

        recipeListDiv.innerHTML = '<p>Finding recipes...</p>';

        try {
            // No API key is sent from the browser!
            const response = await fetch(apiUrl);

            const data = await response.json(); // Get the JSON data

            if (!response.ok) {
                // This will show errors from our Python server
                throw new Error(data.error || 'An unknown error occurred.');
            }

            recipeListDiv.innerHTML = ''; // Clear loading message

            if (data.length === 0) {
                recipeListDiv.innerHTML = '<p>No recipes found with those ingredients. Try removing some.</p>';
                return;
            }

            // The data is the 'recipes' list
            data.forEach(function(recipe) {
                const recipeElement = document.createElement('div');
                recipeElement.className = 'recipe-card';
                recipeElement.dataset.recipeId = recipe.id;
                recipeElement.addEventListener('click', getRecipeUrl);

                recipeElement.innerHTML = `
                    <img src="${recipe.image}" alt="${recipe.title}">
                    <h3>${recipe.title}</h3>
                `;
                recipeListDiv.appendChild(recipeElement);
            });

        } catch (error) {
            console.error('Error fetching recipes:', error);
            recipeListDiv.innerHTML = `<p>Sorry, there was an error: ${error.message}</p>`;
        }
    }

    findButton.addEventListener('click', findRecipes);

    // This function gets the URL by calling our Python server
    async function getRecipeUrl(event) {
        const recipeId = event.currentTarget.dataset.recipeId;
        document.body.style.cursor = 'wait';

        // === CHANGED ===
        // We now call our *own* server route /api/get-url
        const apiUrl = `/api/get-url?id=${recipeId}`;

        try {
            const response = await fetch(apiUrl);
            const data = await response.json();

            if (!response.ok) {
                 throw new Error(data.error || 'An unknown error occurred.');
            }

            if (data.url) {
                window.open(data.url, '_blank');
            } else {
                alert('Sorry, a URL was not found for that recipe.');
            }

        } catch (error) {
            console.error('Error fetching recipe URL:', error);
            alert(`Sorry, there was an error: ${error.message}`);
        } finally {
            document.body.style.cursor = 'default';
        }
    }
});