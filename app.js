// 1. References to HTML Elements
const container = document.getElementById('games-container');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');

// Pagination Variables
const LIMITE = 20;
let offset = 0;

// API Base URL
const API_URL = 'https://pokeapi.co/api/v2/pokemon';

// 2. Fetch Pokémon List
async function obtenerPokemons(mostrarCarga = false) {
    try {
        if (mostrarCarga) {
            container.innerHTML = '<div class="loading-container"><img src="assets/gifs/pokeball-gif.gif" class="loading-gif" alt="Loading..."></div>';
        } else {
            container.innerHTML = '';
        }
        
        const respuesta = await fetch(`${API_URL}?limit=${LIMITE}&offset=${offset}`);
        const datos = await respuesta.json();
        
        container.innerHTML = '';

        const promesas = datos.results.map(async (pokemon) => {
            const resDetalle = await fetch(pokemon.url);
            return resDetalle.json();
        });
        
        const detalles = await Promise.all(promesas);
        detalles.forEach(detalle => crearTarjetaPokemon(detalle));

        actualizarBotones();

    } catch (error) {
        console.error("Error loading the list:", error);
    }
}

// 3. Inject Pokémon Card HTML
function crearTarjetaPokemon(pokemon) {
    const tarjeta = document.createElement('div');
    tarjeta.classList.add('game-card');

    const nombre = pokemon.name.toUpperCase();
    const id = pokemon.id;
    const imagen = pokemon.sprites.front_default || 'https://via.placeholder.com/120?text=No+Image'; 
    const tipo = pokemon.types[0].type.name;

    tarjeta.innerHTML = `
        <img src="${imagen}" alt="${nombre}">
        <span class="poke-id">#${id}</span>
        <h3>${nombre}</h3>
        <p class="poke-tipo type-${tipo}">${tipo}</p>
    `;

    container.appendChild(tarjeta);
}

// 4. Search Bar Logic
async function buscarPokemon() {
    const textoBusqueda = searchInput.value.toLowerCase().trim();

    if (textoBusqueda === "") {
        obtenerPokemons(false);
        return;
    }

    container.innerHTML = '<p class="loading">Searching...</p>';

    try {
        const respuesta = await fetch(`${API_URL}/${textoBusqueda}`);
        if (!respuesta.ok) throw new Error("Pokémon not found");

        const detallePokemon = await respuesta.json();
        container.innerHTML = '';
        crearTarjetaPokemon(detallePokemon);
        
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';

    } catch (error) {
        console.error(error);
        container.innerHTML = `
            <div class="error-box">
                <p class="error">❌ No Pokémon found with that name or ID.</p>
                <button onclick="location.reload()" style="margin-top:10px; padding: 8px 16px; cursor:pointer; border-radius:20px; border:none; font-weight:bold; background-color:#1ed760; color:#000;">Go Back</button>
            </div>
        `;
    }
}

// 5. Pagination Buttons Controls
function actualizarBotones() {
    prevBtn.style.display = 'inline-block';
    nextBtn.style.display = 'inline-block';
    prevBtn.disabled = (offset === 0);
}

// Pagination Event Listeners
nextBtn.addEventListener('click', () => {
    offset += LIMITE;
    obtenerPokemons(true);
});

prevBtn.addEventListener('click', () => {
    if (offset > 0) {
        offset -= LIMITE;
        obtenerPokemons(true);
    }
});

// Search Event Listeners
searchBtn.addEventListener('click', buscarPokemon);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') buscarPokemon();
});

// Initial Load
obtenerPokemons();