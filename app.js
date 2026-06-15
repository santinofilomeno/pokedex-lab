// 1. Referencias al HTML de la PokeDex
const container = document.getElementById('games-container');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const typeTagsContainer = document.getElementById('type-tags');
const statsModal = document.getElementById('stats-modal');
const modalOverlay = document.getElementById('modal-overlay');
const modalCloseBtn = document.getElementById('modal-close-btn');
const modalBody = document.getElementById('modal-body');
const sectionTitle = document.getElementById('section-title');

// Referencias del Minijuego de Trivia
const startGameBtn = document.getElementById('start-game-btn');
const gameModal = document.getElementById('game-modal');
const gameModalOverlay = document.getElementById('game-modal-overlay');
const gameCloseBtn = document.getElementById('game-close-btn');
const gamePokemonImg = document.getElementById('game-pokemon-img');
const gameChoicesContainer = document.getElementById('game-choices-container');
const currentStreakSpan = document.getElementById('current-streak');
const highScoreSpan = document.getElementById('high-score');

// Referencias del Botón Aleatorio
const surpriseBtn = document.getElementById('surprise-btn');

// Referencias del Panel Flotante de Equipo
const squadPanel = document.getElementById('squad-panel');
const squadHeader = document.getElementById('squad-header');
const squadCountSpan = document.getElementById('squad-count');
const squadContentList = document.getElementById('squad-content-list');

// Variables de paginación y filtrado
const LIMITE = 20;
let offset = 0;
let tipoSeleccionado = null;
let pokemonFiltrados = []; // Almacena pokemon cuando filtramos por tipo

// Variables de Trivia
let rachaActual = 0;
let recordMaximo = parseInt(localStorage.getItem('pokedex_trivia_highscore') || '0');
let pokemonCorrecto = null;

// Variables de Equipo (Squad)
let miEquipo = JSON.parse(localStorage.getItem('pokedex_squad') || '[]');

// URL base de la API
const API_URL = 'https://pokeapi.co/api/v2/pokemon';

// Lista de tipos principales para los Tags estilo Spotify
const TIPOS_POKEMON = [
    'todos', 'normal', 'fire', 'water', 'electric', 'grass', 'ice', 
    'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 
    'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'
];

// Nombres de tipos traducidos al español para visualización en los Tags
const TRADUCCIONES_TIPOS = {
    'todos': 'Todos',
    'normal': 'Normal',
    'fire': 'Fuego',
    'water': 'Agua',
    'electric': 'Eléctrico',
    'grass': 'Planta',
    'ice': 'Hielo',
    'fighting': 'Lucha',
    'poison': 'Veneno',
    'ground': 'Tierra',
    'flying': 'Volador',
    'psychic': 'Psíquico',
    'bug': 'Bicho',
    'rock': 'Roca',
    'ghost': 'Fantasma',
    'dragon': 'Dragón',
    'dark': 'Siniestro',
    'steel': 'Acero',
    'fairy': 'Hada'
};

// Base de datos local de Pokémon de Kanto para la Trivia
const KANTO_POKEMON_NAMES = [
    "Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon", "Charizard", 
    "Squirtle", "Wartortle", "Blastoise", "Caterpie", "Metapod", "Butterfree", 
    "Weedle", "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", 
    "Rattata", "Raticate", "Spearow", "Fearow", "Ekans", "Arbok", 
    "Pikachu", "Raichu", "Sandshrew", "Sandslash", "Nidoran♀", "Nidorina", 
    "Nidoqueen", "Nidoran♂", "Nidorino", "Nidoking", "Clefairy", "Clefable", 
    "Vulpix", "Ninetales", "Jigglypuff", "Wigglytuff", "Zubat", "Golbat", 
    "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", 
    "Venomoth", "Diglett", "Dugtrio", "Meowth", "Persian", "Psyduck", 
    "Golduck", "Mankey", "Primeape", "Growlithe", "Arcanine", "Poliwag", 
    "Poliwhirl", "Poliwrath", "Abra", "Kadabra", "Alakazam", "Machop", 
    "Machoke", "Machamp", "Bellsprout", "Weepinbell", "Victreebel", "Tentacool", 
    "Tentacruel", "Geodude", "Graveler", "Golem", "Ponyta", "Rapidash", 
    "Slowpoke", "Slowbro", "Magnemite", "Magneton", "Farfetch'd", "Doduo", 
    "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder", 
    "Cloyster", "Gastly", "Haunter", "Gengar", "Onix", "Drowzee", 
    "Hypno", "Krabby", "Kingler", "Voltorb", "Electrode", "Exeggcute", 
    "Exeggutor", "Cubone", "Marowak", "Hitmonlee", "Hitmonchan", "Lickitung", 
    "Koffing", "Weezing", "Rhyhorn", "Rhydon", "Chansey", "Tangela", 
    "Kangaskhan", "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", 
    "Starmie", "Mr. Mime", "Scyther", "Jynx", "Electabuzz", "Magmar", 
    "Pinsir", "Tauros", "Magikarp", "Gyarados", "Lapras", "Ditto", 
    "Eevee", "Vaporeon", "Jolteon", "Flareon", "Porygon", "Omanyte", 
    "Omastar", "Kabuto", "Kabutops", "Aerodactyl", "Snorlax", "Articuno", 
    "Zapdos", "Moltres", "Dratini", "Dragonair", "Dragonite", "Mewtwo", 
    "Mew"
];

// 2. Inicialización y Renderizado de Filtros
function inicializarFiltros() {
    typeTagsContainer.innerHTML = '';
    TIPOS_POKEMON.forEach(tipo => {
        const boton = document.createElement('button');
        boton.classList.add('tag-btn');
        if (tipo === 'todos') {
            boton.classList.add('active');
        }
        boton.textContent = TRADUCCIONES_TIPOS[tipo] || tipo;
        boton.dataset.tipo = tipo;

        boton.addEventListener('click', () => {
            document.querySelectorAll('.tag-btn').forEach(btn => btn.classList.remove('active'));
            boton.classList.add('active');
            seleccionarTipo(tipo);
        });

        typeTagsContainer.appendChild(boton);
    });
}

// 3. Manejo de Selección de Tipo
async function seleccionarTipo(tipo) {
    offset = 0;
    searchInput.value = ''; // Limpiar buscador
    
    if (tipo === 'todos') {
        tipoSeleccionado = null;
        pokemonFiltrados = [];
        sectionTitle.textContent = "Resultados de la PokeDex";
        obtenerPokemons(true);
    } else {
        tipoSeleccionado = tipo;
        sectionTitle.textContent = `Tipo: ${TRADUCCIONES_TIPOS[tipo] || tipo}`;
        
        container.innerHTML = '<div class="loading-container"><img src="assets/gifs/pokeball.gif" class="loading-gif" alt="Cargando..."></div>';
        prevBtn.style.display = 'none';
        nextBtn.style.display = 'none';

        try {
            const respuesta = await fetch(`https://pokeapi.co/api/v2/type/${tipo}`);
            const datos = await respuesta.json();
            pokemonFiltrados = datos.pokemon.map(p => p.pokemon);
            obtenerPokemons(false); // Ya mostramos el cargando antes
        } catch (error) {
            console.error("Error al obtener Pokémon por tipo:", error);
            container.innerHTML = '<p class="error">Error al cargar Pokémon de este tipo.</p>';
        }
    }
}

// 4. Función para obtener y renderizar Pokémon (con soporte de tipo)
async function obtenerPokemons(mostrarCarga = false) {
    try {
        if (mostrarCarga) {
            container.innerHTML = '<div class="loading-container"><img src="assets/gifs/pokeball.gif" class="loading-gif" alt="Cargando..."></div>';
        }
        
        let resultados = [];
        
        if (tipoSeleccionado === null) {
            // Flujo normal paginado desde la API
            const respuesta = await fetch(`${API_URL}?limit=${LIMITE}&offset=${offset}`);
            const datos = await respuesta.json();
            resultados = datos.results;
        } else {
            // Flujo filtrado por tipo con paginación local
            resultados = pokemonFiltrados.slice(offset, offset + LIMITE);
        }

        if (resultados.length === 0) {
            container.innerHTML = '<p class="error">No se encontraron Pokémon.</p>';
            actualizarBotones();
            return;
        }

        // Obtener detalles de todos los Pokémon de forma concurrente
        const promesas = resultados.map(async (pokemon) => {
            const resDetalle = await fetch(pokemon.url);
            return resDetalle.json();
        });
        
        const detalles = await Promise.all(promesas);
        container.innerHTML = '';
        
        detalles.forEach(detalle => crearTarjetaPokemon(detalle));
        actualizarBotones();

    } catch (error) {
        console.error("Error al cargar la lista:", error);
        container.innerHTML = '<p class="error">Ocurrió un error al cargar la lista de Pokémon.</p>';
    }
}

// 5. Función para inyectar el HTML de una tarjeta
function crearTarjetaPokemon(pokemon) {
    const tarjeta = document.createElement('div');
    tarjeta.classList.add('game-card');

    const nombre = pokemon.name.toUpperCase();
    const id = pokemon.id;
    // Imagen en alta resolución (official-artwork) con fallback
    const imagen = pokemon.sprites.other['official-artwork'].front_default || 
                   pokemon.sprites.front_default || 
                   'https://via.placeholder.com/120?text=No+Image'; 
    const tipo = pokemon.types[0].type.name;

    const enEquipo = esParteDelEquipo(id);

    tarjeta.innerHTML = `
        <button class="btn-heart ${enEquipo ? 'active' : ''}" data-id="${id}" title="${enEquipo ? 'Quitar del equipo' : 'Agregar al equipo'}">♥</button>
        <img src="${imagen}" alt="${nombre}" loading="lazy">
        <span class="poke-id">#${id.toString().padStart(3, '0')}</span>
        <h3>${nombre}</h3>
        <div class="types-wrapper">
            ${pokemon.types.map(t => `<span class="poke-tipo type-${t.type.name}">${t.type.name}</span>`).join('')}
        </div>
    `;

    // Asignar evento al corazón (Agregar/Eliminar de favoritos)
    const heartBtn = tarjeta.querySelector('.btn-heart');
    heartBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Evitar abrir detalles al hacer click en el corazón
        toggleEquipo(pokemon, heartBtn);
    });

    // Abrir modal de detalles al hacer click en la tarjeta
    tarjeta.addEventListener('click', () => abrirModalDetalles(pokemon));

    container.appendChild(tarjeta);
}

// 6. Modal de Detalles de Pokémon (con controles de Shiny)
function abrirModalDetalles(pokemon) {
    const nombre = pokemon.name.toUpperCase();
    const id = pokemon.id;
    const imagenNormal = pokemon.sprites.other['official-artwork'].front_default || 
                         pokemon.sprites.front_default || 
                         'https://via.placeholder.com/150?text=No+Image';
    const imagenShiny = pokemon.sprites.other['official-artwork'].front_shiny || 
                        pokemon.sprites.front_shiny || 
                        imagenNormal;
    
    // Traducir nombres de stats
    const traduccionesStats = {
        'hp': 'Vida (HP)',
        'attack': 'Ataque',
        'defense': 'Defensa',
        'special-attack': 'At. Especial',
        'special-defense': 'Def. Especial',
        'speed': 'Velocidad'
    };

    const mainType = pokemon.types[0].type.name;

    // Generar estructura HTML del modal
    let statsHTML = '';
    pokemon.stats.forEach(s => {
        const nombreStat = traduccionesStats[s.stat.name] || s.stat.name;
        const valorStat = s.base_stat;
        // Escalado sobre 200 como máximo
        const porcentaje = Math.min((valorStat / 200) * 100, 100);

        statsHTML += `
            <div class="stat-item">
                <span class="stat-name">${nombreStat}</span>
                <span class="stat-value">${valorStat}</span>
                <div class="stat-bar-bg">
                    <div class="stat-bar-fill" data-width="${porcentaje}" style="width: 0%; background-color: var(--type-${mainType})"></div>
                </div>
            </div>
        `;
    });

    modalBody.innerHTML = `
        <div class="pokemon-detail-header">
            <img src="${imagenNormal}" id="detail-pokemon-img" alt="${nombre}">
            <h2>${nombre}</h2>
            <span class="poke-id">#${id.toString().padStart(3, '0')}</span>
            <div class="types-wrapper">
                ${pokemon.types.map(t => `<span class="poke-tipo type-${t.type.name}">${t.type.name}</span>`).join('')}
            </div>
        </div>
        
        <!-- Acciones especiales del Modal (Shiny) -->
        <div class="modal-actions">
            <button class="btn-modal-action btn-shiny-toggle" id="modal-shiny-btn" title="Alternar versión Shiny">
                <svg viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>
            </button>
        </div>

        <div class="stats-list">
            ${statsHTML}
        </div>
    `;

    // Asignar listener al conmutador Shiny
    const modalShinyBtn = document.getElementById('modal-shiny-btn');
    const detailImg = document.getElementById('detail-pokemon-img');

    modalShinyBtn.addEventListener('click', () => {
        const header = document.querySelector('.pokemon-detail-header');
        
        if (modalShinyBtn.classList.contains('active')) {
            modalShinyBtn.classList.remove('active');
            detailImg.src = imagenNormal;
            
            // Remover destellos Shiny
            const oldSparkles = header.querySelector('.sparkle-container');
            if (oldSparkles) oldSparkles.remove();
        } else {
            modalShinyBtn.classList.add('active');
            detailImg.src = imagenShiny;
            
            // Inyectar destellos Shiny animados
            const oldSparkles = header.querySelector('.sparkle-container');
            if (oldSparkles) oldSparkles.remove();
            
            const sparklesDiv = document.createElement('div');
            sparklesDiv.classList.add('sparkle-container');
            
            for (let i = 0; i < 18; i++) {
                const sparkle = document.createElement('div');
                sparkle.classList.add('sparkle');
                sparkle.style.left = `${Math.random() * 80 + 10}%`;
                sparkle.style.animationDelay = `${Math.random() * 1.5}s`;
                sparkle.style.setProperty('--x-move', `${Math.random() * 60 - 30}px`);
                sparklesDiv.appendChild(sparkle);
            }
            header.appendChild(sparklesDiv);
        }
    });

    // Mostrar modal
    statsModal.classList.remove('hidden');

    // Trigger de la animación de las barras de progreso
    setTimeout(() => {
        const barras = modalBody.querySelectorAll('.stat-bar-fill');
        barras.forEach(b => {
            b.style.width = `${b.dataset.width}%`;
        });
    }, 50);
}

// Función para cerrar modal
function cerrarModal() {
    statsModal.classList.add('hidden');
}

// Eventos del modal
modalCloseBtn.addEventListener('click', cerrarModal);
modalOverlay.addEventListener('click', cerrarModal);

// 7. Lógica de "Mi Equipo Pokémon" (Squad Panel & LocalStorage)
function esParteDelEquipo(id) {
    return miEquipo.some(p => p.id === id);
}

function toggleEquipo(pokemon, button) {
    const index = miEquipo.findIndex(p => p.id === pokemon.id);
    
    if (index > -1) {
        // Remover del equipo
        miEquipo.splice(index, 1);
        button.classList.remove('active');
        button.title = "Agregar al equipo";
    } else {
        // Agregar al equipo (máximo 6)
        if (miEquipo.length >= 6) {
            alert("⚠️ ¡Equipo lleno! Puedes llevar un máximo de 6 Pokémon como un verdadero entrenador.");
            return;
        }
        
        miEquipo.push({
            id: pokemon.id,
            name: pokemon.name,
            sprite: pokemon.sprites.front_default || pokemon.sprites.other['official-artwork'].front_default
        });
        button.classList.add('active');
        button.title = "Quitar del equipo";
    }
    
    localStorage.setItem('pokedex_squad', JSON.stringify(miEquipo));
    renderizarEquipo();
}

function renderizarEquipo() {
    squadCountSpan.textContent = miEquipo.length;
    squadContentList.innerHTML = '';
    
    if (miEquipo.length === 0) {
        squadContentList.innerHTML = '<div class="squad-empty">Tu equipo está vacío. ¡Haz clic en el ♥ de las tarjetas para armar tu equipo de 6!</div>';
        return;
    }
    
    miEquipo.forEach(p => {
        const item = document.createElement('div');
        item.classList.add('squad-item');
        
        item.innerHTML = `
            <div class="squad-item-info">
                <img src="${p.sprite}" class="squad-item-img" alt="${p.name}">
                <span class="squad-item-name">${p.name}</span>
            </div>
            <button class="btn-remove-squad" title="Eliminar del equipo">&times;</button>
        `;
        
        // Hacer click en la fila abre la ficha de detalles
        item.querySelector('.squad-item-info').addEventListener('click', async () => {
            try {
                const res = await fetch(`${API_URL}/${p.id}`);
                const details = await res.json();
                abrirModalDetalles(details);
            } catch (err) {
                console.error("Error al abrir detalles desde el equipo:", err);
            }
        });
        
        // Quitar del equipo
        item.querySelector('.btn-remove-squad').addEventListener('click', (e) => {
            e.stopPropagation();
            eliminarDelEquipo(p.id);
        });
        
        squadContentList.appendChild(item);
    });
}

function eliminarDelEquipo(id) {
    miEquipo = miEquipo.filter(p => p.id !== id);
    localStorage.setItem('pokedex_squad', JSON.stringify(miEquipo));
    renderizarEquipo();
    
    // Desactivar el corazón de la grilla si el elemento está visible
    const heartBtn = document.querySelector(`.btn-heart[data-id="${id}"]`);
    if (heartBtn) {
        heartBtn.classList.remove('active');
        heartBtn.title = "Agregar al equipo";
    }
}

// Inicializar la interacción del Panel de Equipo
function inicializarPanelEquipo() {
    squadHeader.addEventListener('click', () => {
        squadPanel.classList.toggle('collapsed');
    });
    renderizarEquipo();
}

// 8. Lógica del Botón Sorpréndeme (Aleatorio)
function inicializarSorprendeme() {
    surpriseBtn.addEventListener('click', async () => {
        // Pick a random ID between 1 and 1025 (Gen 9 total)
        const randomId = Math.floor(Math.random() * 1025) + 1;
        
        container.innerHTML = '<div class="loading-container"><img src="assets/gifs/pokeball.gif" class="loading-gif" alt="Sorprendiendo..."></div>';
        
        try {
            const res = await fetch(`${API_URL}/${randomId}`);
            if (!res.ok) throw new Error("Pokémon no encontrado");
            const pokemon = await res.json();
            
            // Restablecer la lista detrás del modal
            obtenerPokemons(false);
            
            // Abrir modal inmediatamente
            abrirModalDetalles(pokemon);
        } catch (err) {
            console.error("Error al obtener Pokémon aleatorio:", err);
            restaurarLista();
        }
    });
}

// 9. Lógica del Buscador (Mejorado sin recargas físicas)
async function buscarPokemon() {
    const textoBusqueda = searchInput.value.toLowerCase().trim();

    if (textoBusqueda === "") {
        restaurarLista();
        return;
    }

    container.innerHTML = '<div class="loading-container"><img src="assets/gifs/pokeball.gif" class="loading-gif" alt="Buscando..."></div>';
    prevBtn.style.display = 'none';
    nextBtn.style.display = 'none';
    sectionTitle.textContent = `Búsqueda: "${textoBusqueda}"`;

    try {
        const respuesta = await fetch(`${API_URL}/${textoBusqueda}`);
        if (!respuesta.ok) throw new Error("Pokémon no encontrado");

        const detallePokemon = await respuesta.json();
        container.innerHTML = '';
        crearTarjetaPokemon(detallePokemon);

    } catch (error) {
        container.innerHTML = `
            <div class="error-box">
                <p class="error">❌ No se encontró ningún Pokémon con el nombre o ID "${textoBusqueda}".</p>
                <button id="error-back-btn">Volver a la PokeDex</button>
            </div>
        `;
        document.getElementById('error-back-btn').addEventListener('click', restaurarLista);
    }
}

// Función para limpiar búsqueda y volver a la lista actual
function restaurarLista() {
    searchInput.value = "";
    if (tipoSeleccionado) {
        sectionTitle.textContent = `Tipo: ${TRADUCCIONES_TIPOS[tipoSeleccionado] || tipoSeleccionado}`;
    } else {
        sectionTitle.textContent = "Resultados de la PokeDex";
    }
    obtenerPokemons(true);
}

// 10. Lógica del Minijuego de Trivia ("¿Quién es este Pokémon?" - SIN SONIDO)
function inicializarJuego() {
    currentStreakSpan.textContent = rachaActual;
    highScoreSpan.textContent = recordMaximo;

    startGameBtn.addEventListener('click', () => {
        gameModal.classList.remove('hidden');
        cargarNuevaTrivia();
    });

    gameCloseBtn.addEventListener('click', cerrarJuego);
    document.getElementById('game-modal-overlay').addEventListener('click', cerrarJuego);
}

function cerrarJuego() {
    gameModal.classList.add('hidden');
}

async function cargarNuevaTrivia() {
    gameChoicesContainer.innerHTML = '<p style="text-align:center; width:100%; grid-column:1/-1;">Preparando Pokémon...</p>';
    gamePokemonImg.src = "";
    gamePokemonImg.classList.add('game-silhouette');

    // 1. Elegir un Pokémon aleatorio de Kanto (1 - 151)
    const idCorrecto = Math.floor(Math.random() * 151) + 1;
    const nombreCorrecto = KANTO_POKEMON_NAMES[idCorrecto - 1];

    try {
        const res = await fetch(`${API_URL}/${idCorrecto}`);
        pokemonCorrecto = await res.json();

        // Cargar imagen de silueta
        gamePokemonImg.src = pokemonCorrecto.sprites.other['official-artwork'].front_default || 
                             pokemonCorrecto.sprites.front_default;

        // 2. Generar distractores únicos
        const opciones = [nombreCorrecto];
        while (opciones.length < 4) {
            const idAleatorio = Math.floor(Math.random() * 151);
            const nombreAleatorio = KANTO_POKEMON_NAMES[idAleatorio];
            if (!opciones.includes(nombreAleatorio)) {
                opciones.push(nombreAleatorio);
            }
        }

        // Mezclar las opciones
        opciones.sort(() => Math.random() - 0.5);

        // 3. Renderizar botones de opciones
        gameChoicesContainer.innerHTML = '';
        opciones.forEach(nombre => {
            const btn = document.createElement('button');
            btn.textContent = nombre;
            btn.addEventListener('click', () => verificarRespuesta(nombre, btn));
            gameChoicesContainer.appendChild(btn);
        });

    } catch (err) {
        console.error("Error al cargar la trivia:", err);
        gameChoicesContainer.innerHTML = '<p class="error">Error de conexión. Inténtalo de nuevo.</p>';
    }
}

function verificarRespuesta(nombreElegido, botonElegido) {
    const botones = gameChoicesContainer.querySelectorAll('button');
    botones.forEach(b => b.disabled = true);

    // Quitar la silueta para revelar el Pokémon
    gamePokemonImg.classList.remove('game-silhouette');

    const nombreCorrecto = KANTO_POKEMON_NAMES[pokemonCorrecto.id - 1];

    if (nombreElegido === nombreCorrecto) {
        // Victoria
        botonElegido.classList.add('choice-correct');
        rachaActual++;
        currentStreakSpan.textContent = rachaActual;

        // Guardar récord
        if (rachaActual > recordMaximo) {
            recordMaximo = rachaActual;
            localStorage.setItem('pokedex_trivia_highscore', recordMaximo);
            highScoreSpan.textContent = recordMaximo;
        }

        // Cargar nueva ronda en 2.5 segundos
        setTimeout(cargarNuevaTrivia, 2500);
    } else {
        // Derrota
        botonElegido.classList.add('choice-incorrect');
        
        // Resaltar el correcto
        botones.forEach(b => {
            if (b.textContent === nombreCorrecto) {
                b.classList.add('choice-correct');
            }
        });

        rachaActual = 0;
        currentStreakSpan.textContent = rachaActual;

        // Cargar nueva ronda en 3 segundos
        setTimeout(cargarNuevaTrivia, 3000);
    }
}

// 11. Funciones de control para los botones de páginas
function actualizarBotones() {
    prevBtn.style.display = 'inline-block';
    nextBtn.style.display = 'inline-block';
    prevBtn.disabled = (offset === 0);

    if (tipoSeleccionado !== null) {
        nextBtn.disabled = (offset + LIMITE >= pokemonFiltrados.length);
    } else {
        nextBtn.disabled = false; // El flujo general de PokeAPI siempre tiene siguiente página
    }
}

// Eventos de los botones de paginación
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

// Eventos del buscador
searchBtn.addEventListener('click', buscarPokemon);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') buscarPokemon();
});

// 12. Ejecución Inicial
inicializarFiltros();
obtenerPokemons();
inicializarJuego();
inicializarPanelEquipo();
inicializarSorprendeme();