document.addEventListener('DOMContentLoaded', () => {
    fetchHistory();

    const form = document.getElementById('plagiarismForm');
    const fileUpload = document.getElementById('fileUpload');
    const codeText = document.getElementById('codeText');
    const resultContainer = document.getElementById('resultContainer');
    const scanIcon = document.getElementById('scanIcon');

    // Handle file upload reading
    fileUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(evt) {
                codeText.value = evt.target.result;
            };
            reader.readAsText(file);
        }
    });

    // Handle form submit
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const author = document.getElementById('author').value;
        const code = codeText.value;

        // UI Scanning State
        scanIcon.classList.remove('fa-radar');
        scanIcon.classList.add('fa-spinner', 'fa-spin');
        
        resultContainer.innerHTML = `
            <div class="scanning d-flex flex-column align-items-center">
                <div class="spinner-border text-primary mb-3" role="status" style="width: 3rem; height: 3rem;"></div>
                <h4 class="fw-bold">Analyzing Patterns...</h4>
                <p class="text-muted small">Running N-Gram tokenization against database</p>
            </div>
        `;

        try {
            const response = await fetch('/api/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ author, code_text: code })
            });

            const data = await response.json();
            
            if (response.ok) {
                setTimeout(() => {
                    displayResult(data);
                    fetchHistory();
                }, 1000); // Simulate processing time for cool effect
            } else {
                throw new Error(data.error);
            }
        } catch (error) {
            resultContainer.innerHTML = `
                <div class="text-danger">
                    <i class="fa-solid fa-triangle-exclamation display-4 mb-3"></i>
                    <h4>Error Analyzing Code</h4>
                    <p>${error.message}</p>
                </div>
            `;
        } finally {
            scanIcon.classList.add('fa-radar');
            scanIcon.classList.remove('fa-spinner', 'fa-spin');
        }
    });
});

function displayResult(data) {
    const resultContainer = document.getElementById('resultContainer');
    
    // Determine color based on severity
    let colorClass, iconClass, statusMsg;
    if (data.plagiarismScore > 60) {
        colorClass = 'text-danger';
        iconClass = 'fa-skull-crossbones';
        statusMsg = 'High Plagiarism Detected!';
    } else if (data.plagiarismScore > 30) {
        colorClass = 'text-warning';
        iconClass = 'fa-triangle-exclamation';
        statusMsg = 'Moderate Overlap. Review Needed.';
    } else {
        colorClass = 'text-success';
        iconClass = 'fa-shield-check';
        statusMsg = 'Code appears highly original.';
    }

    resultContainer.innerHTML = `
        <div class="text-center w-100 fade-in">
            <h4 class="text-muted fw-semibold mb-4">Analysis Result</h4>
            
            <div class="result-circle mb-4">
                <span class="score-text ${colorClass}">${data.plagiarismScore}%</span>
                <span class="text-muted small text-uppercase fw-bold tracking-widest">Similarity</span>
            </div>

            <h5 class="${colorClass} fw-bold mb-3"><i class="fa-solid ${iconClass} me-2"></i>${statusMsg}</h5>
            
            ${data.matchedWith ? `
                <div class="alert alert-dark border border-secondary mt-4 text-start" style="background: rgba(0,0,0,0.2);">
                    <p class="mb-1 text-muted small">Highest structural match found with:</p>
                    <strong class="text-light"><i class="fa-solid fa-user-astronaut me-2"></i> ${data.matchedWith}</strong>
                </div>
            ` : ''}
        </div>
    `;
    
    // Add CSS fade-in
    resultContainer.querySelector('.fade-in').style.animation = 'pulse 0.5s ease-out';
}

async function fetchHistory() {
    try {
        const res = await fetch('/api/submissions');
        const data = await res.json();
        
        const tbody = document.getElementById('historyTableBody');
        tbody.innerHTML = '';

        if (data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="3" class="text-center text-muted">No submissions found.</td></tr>`;
            return;
        }

        data.forEach(sub => {
            const codePreview = sub.code_text.substring(0, 50).replace(/</g, "&lt;").replace(/>/g, "&gt;") + '...';
            const dateStr = new Date(sub.created_at).toLocaleString();
            
            tbody.innerHTML += `
                <tr>
                    <td class="fw-semibold text-light"><i class="fa-solid fa-user-circle me-2 text-primary"></i> ${sub.author}</td>
                    <td class="code-font text-muted small">${codePreview}</td>
                    <td class="small opacity-75"><i class="fa-regular fa-calendar me-1"></i> ${dateStr}</td>
                </tr>
            `;
        });
    } catch (error) {
        console.error("Error fetching history", error);
    }
}
