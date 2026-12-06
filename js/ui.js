import { getSpellLevelLabel } from "./character-utils.js";
import { updateFavicon } from "./favicon.js";

// ============================================================
// ui.js
// Handles rendering and user interface behavior.
// ============================================================

// ------------------------------------------------------------
// Reference Page Links
// ------------------------------------------------------------

// REFERENCE_PAGES are now loaded from data/refs.json


// ============================================================
// Render Dashboard
// ============================================================

/**
 * Displays an error message in the UI.
 * @param {string} message - The error message to display.
 */
export function showError(message) {
    const banner = document.getElementById("error-banner");
    const messageEl = document.getElementById("error-message");

    if (banner && messageEl) {
        messageEl.textContent = message;
        banner.style.display = "block";
    }
}

// ------------------------------------------------------------
// Create Link
// ------------------------------------------------------------

function createLink(item) {
    const link = document.createElement("a");

    link.textContent = item.name;
    link.href = item.url;

    // All links reuse the same reference tab
    link.target = "dnd-reference";

    //link.rel = "noopener noreferrer";

    link.classList.add("dashboard-link");

    return link;
}

// ------------------------------------------------------------
// Render Lists of Items (e.g. prepared spells)
// ------------------------------------------------------------

function renderList(items, container) {

    container.innerHTML = "";

    for (const item of items) {
        const link = createLink(item);
        container.appendChild(link);
    }
}

// ------------------------------------------------------------
// Character Section (main)
// ------------------------------------------------------------
function renderCharacter(character) {

    // Header
    document.getElementById("character-name").textContent =
        character.name;

    const className = character.class?.name || "Adventurer";
    const levelName = character.level ? `Level ${character.level}` : "Character";

    const subclassName = character.subclass
        ? ` (${character.subclass.name})`
        : "";

    document.getElementById("character-summary").textContent =
        `${levelName} ${className}${subclassName}`;

    // Species
    const speciesContainer =
        document.getElementById("character-species");

    speciesContainer.innerHTML = "";

    if (character.species) {
        speciesContainer.appendChild(
            createLink(character.species)
        );
    }


    // Class & Subclass
    const classContainer =
        document.getElementById("character-classes");

    classContainer.innerHTML = "";

    if (character.class) {
        classContainer.appendChild(
            createLink(character.class)
        );
    }

    if (character.subclass) {
        const subclassLink = createLink(character.subclass);

        subclassLink.classList.add("subclass");

        classContainer.appendChild(subclassLink);
    }


    // Feats
    const featsContainer =
        document.getElementById("character-feats");

    renderList(character.feats, featsContainer);

}

function renderCategorizedList(items, container, headingTag) {
    const categories = new Map();
    const uncategorized = [];

    for (const item of items) {
        if (!item.category) {
            uncategorized.push(item);
            continue;
        }

        if (!categories.has(item.category)) {
            categories.set(item.category, []);
        }
        categories.get(item.category).push(item);
    }

    for (const [category, entries] of categories) {
        const group = document.createElement("div");
        group.className = "item-category";

        const heading = document.createElement(headingTag);
        heading.textContent = category;

        group.append(heading, createItemList(entries));
        container.appendChild(group);
    }

    if (uncategorized.length > 0) {
        const list = createItemList(uncategorized);
        if (categories.size > 0) {
            list.classList.add("uncategorized");
        }
        container.appendChild(list);
    }
}

function createItemList(items) {
    const list = document.createElement("div");
    list.className = "item-links";
    renderList(items, list);
    return list;
}

function renderSpells(character) {
    const container = document.getElementById("spell-links");
    container.replaceChildren();

    const levels = Object.entries(character.spells ?? {}).filter(([, spells]) => spells.length > 0);
    if (levels.length === 0) {
        container.innerHTML = "<p class='muted'>No spells prepared.</p>";
        return;
    }

    for (const [level, spells] of levels) {
        const group = document.createElement("div");
        group.className = "spell-group";

        const heading = document.createElement("h3");
        heading.textContent = getSpellLevelLabel(level);
        group.appendChild(heading);

        renderCategorizedList(spells, group, "h4");
        container.appendChild(group);
    }
}

function renderMagicItems(character) {
    const container = document.getElementById("magic-item-links");
    container.replaceChildren();
    renderCategorizedList(character.magic_items, container, "h3");
}

// Extra Reference Links
function renderReferences(references) {
    const container =
        document.getElementById("reference-links");

    renderList(
        references || [],
        container
    );
}

// ------------------------------------------------------------
// Theme Application
// ------------------------------------------------------------

function applyCharacterTheme(character) {
    const accent = character.theme?.accent || "#8b1e2d";
    document.documentElement.style.setProperty("--accent", accent);
    updateFavicon(character.theme?.accent);
}


// ------------------------------------------------------------
// Character Selector
// ------------------------------------------------------------

export function populateCharacterSelector(characters, activeId) {
    const selector = document.getElementById("character-select");

    selector.innerHTML = "";

    const groups = {};

    for (const character of characters) {
        const groupName = character.group || "Ungrouped";

        if (!groups[groupName]) {
            groups[groupName] = [];
        }

        groups[groupName].push(character);
    }

    for (const [groupName, groupCharacters] of Object.entries(groups)) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = groupName;

        for (const character of groupCharacters) {
            const option = document.createElement("option");

            const selectorId = character.selectorId || character.id;

            option.value = selectorId;
            option.textContent = character.name;

            if (selectorId === activeId) {
                option.selected = true;
            }

            optgroup.appendChild(option);
        }

        selector.appendChild(optgroup);
    }
}

export function renderDashboard(character, references) {
    applyCharacterTheme(character);
    renderCharacter(character);
    renderSpells(character);
    renderMagicItems(character);
    renderReferences(references);
}
