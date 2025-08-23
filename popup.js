// API URLs
const GITHUB_GISTS_API = "https://api.github.com/gists/public";
const STACKOVERFLOW_SEARCH_API = "https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&site=stackoverflow&q=";

// Elements from the DOM
const searchInput = document.getElementById('search');
const searchBtn = document.getElementById('search-btn');
const showSavedBtn = document.getElementById('show-saved-btn');
const resultsDiv = document.getElementById('results');

// Search Button click event
searchBtn.addEventListener('click', async () => {
    const query = searchInput.value;
    if (query) {
        const gistSnippets = await searchGists(query);
        const stackOverflowResults = await searchStackOverflow(query);
        displayResults(gistSnippets, stackOverflowResults);
    }
});

// Function to search GitHub Gists
async function searchGists(query) {
    try {
        const response = await fetch(GITHUB_GISTS_API);
        const gists = await response.json();
        const filteredGists = gists.filter(gist => {
            return Object.values(gist.files).some(file => file.content && file.content.toLowerCase().includes(query.toLowerCase()));
        });
        return filteredGists;
    } catch (error) {
        console.error('Error fetching GitHub Gists:', error);
        return [];
    }
}

// Function to search Stack Overflow
async function searchStackOverflow(query) {
    try {
        const response = await fetch(STACKOVERFLOW_SEARCH_API + encodeURIComponent(query));
        const stackOverflowResults = await response.json();
        return stackOverflowResults.items || [];
    } catch (error) {
        console.error('Error fetching Stack Overflow results:', error);
        return [];
    }
}

// Function to display both Gist and Stack Overflow results
function displayResults(gistSnippets, stackOverflowResults) {
    resultsDiv.innerHTML = ''; // Clear previous results

    if (gistSnippets.length > 0) {
        const gistHeader = document.createElement('h4');
        gistHeader.textContent = "GitHub Gists";
        resultsDiv.appendChild(gistHeader);

        gistSnippets.forEach(snippet => {
            const snippetDiv = document.createElement('div');
            snippetDiv.className = 'snippet';

            const pre = document.createElement('pre');
            pre.textContent = snippet.description || 'No description available';
            snippetDiv.appendChild(pre);

            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'actions';

            const saveBtn = document.createElement('button');
            saveBtn.className = 'save-btn';
            saveBtn.textContent = 'Save';
            saveBtn.addEventListener('click', () => saveSnippet(snippet, 'GitHub'));
            
            actionsDiv.appendChild(saveBtn);
            snippetDiv.appendChild(actionsDiv);

            resultsDiv.appendChild(snippetDiv);
        });
    }

    if (stackOverflowResults.length > 0) {
        const stackOverflowHeader = document.createElement('h4');
        stackOverflowHeader.textContent = "Stack Overflow Results";
        resultsDiv.appendChild(stackOverflowHeader);

        stackOverflowResults.forEach(result => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'snippet';

            const pre = document.createElement('pre');
            pre.innerHTML = `<a href="${result.link}" target="_blank">${result.title}</a>`;
            resultDiv.appendChild(pre);

            const actionsDiv = document.createElement('div');
            actionsDiv.className = 'actions';

            const saveBtn = document.createElement('button');
            saveBtn.className = 'save-btn';
            saveBtn.textContent = 'Save';
            saveBtn.addEventListener('click', () => saveSnippet(result, 'StackOverflow'));
            
            actionsDiv.appendChild(saveBtn);
            resultDiv.appendChild(actionsDiv);

            resultsDiv.appendChild(resultDiv);
        });
    }

    if (gistSnippets.length === 0 && stackOverflowResults.length === 0) {
        resultsDiv.innerHTML = '<p>No snippets found.</p>';
    }
}

// Function to save snippets to local storage
// Function to save snippets to local storage
function saveSnippet(snippet, source) {
    console.log("Saving snippet...", snippet); // Debug log
    chrome.storage.sync.get(['savedSnippets'], function(result) {
        let savedSnippets = result.savedSnippets || [];
        savedSnippets.push({ snippet, source });
        chrome.storage.sync.set({ savedSnippets }, function() {
            alert('Snippet saved from ' + source + '!');
        });
    });
}

showSavedBtn.addEventListener('click', showSavedSnippets);

// Function to refresh saved snippets display
function showSavedSnippets() {
    chrome.storage.sync.get('savedSnippets', function(result) {
        let savedSnippets = result.savedSnippets || [];
        resultsDiv.innerHTML = ''; // Clear previous results

        if (savedSnippets.length === 0) {
            resultsDiv.innerHTML = '<p>No saved snippets found.</p>';
        } else {
            savedSnippets.forEach(function(saved, index) {
                const snippetDiv = document.createElement('div');
                snippetDiv.className = 'snippet';

                // Check the source and format accordingly
                if (saved.source === 'GitHub') {
                    const pre = document.createElement('pre');
                    pre.textContent = saved.snippet.description || 'No description available';
                    snippetDiv.appendChild(pre);

                    const actionsDiv = document.createElement('div');
                    actionsDiv.className = 'actions';

                    const removeBtn = document.createElement('button');
                    removeBtn.className = 'remove-btn';
                    removeBtn.textContent = 'Remove';
                    removeBtn.addEventListener('click', function() {
                        removeSnippet(index); // Pass the index to remove
                    });

                    actionsDiv.appendChild(removeBtn);
                    snippetDiv.appendChild(actionsDiv);
                } else if (saved.source === 'StackOverflow') {
                    const pre = document.createElement('pre');
                    pre.innerHTML = `<a href="${saved.snippet.link}" target="_blank">${saved.snippet.title}</a>`;
                    snippetDiv.appendChild(pre);

                    const actionsDiv = document.createElement('div');
                    actionsDiv.className = 'actions';

                    const removeBtn = document.createElement('button');
                    removeBtn.className = 'remove-btn';
                    removeBtn.textContent = 'Remove';
                    removeBtn.addEventListener('click', function() {
                        removeSnippet(index); // Pass the index to remove
                    });

                    actionsDiv.appendChild(removeBtn);
                    snippetDiv.appendChild(actionsDiv);
                }

                resultsDiv.appendChild(snippetDiv);
            });
        }
    });
}

// Function to handle snippet removal by index
function removeSnippet(index) {
    chrome.storage.sync.get('savedSnippets', function(result) {
        let savedSnippets = result.savedSnippets || [];
        savedSnippets.splice(index, 1); // Remove the snippet at the given index

        chrome.storage.sync.set({ savedSnippets: savedSnippets }, function() {
            alert('Snippet removed!');
            showSavedSnippets(); // Refresh the displayed snippets
        });
    });
}
