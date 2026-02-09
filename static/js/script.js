// Fill example URLs
function fillExample(example) {
    document.getElementById("url").value = example;
    showToast(`📝 Filled example: ${example}`, 'info');
}

// Toast Alert
function showToast(message, type = 'info') {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => {
        toast.className = toast.className.replace(' show', '');
    }, 4000);
}

// Function to truncate long header values
function truncateHeaderValue(value, maxLength = 150) {
    if (!value || typeof value !== 'string') return "";
    if (value.length <= maxLength) return value;
    
    return value.substring(0, maxLength) + '... [' + (value.length - maxLength) + ' more characters]';
}

// Function to calculate score based on percentage (1-10 where 1-10%=1, 11-20%=2, etc.)
function calculateScore(score, total) {
    if (total === 0) return {score: 1, color: '#7f8c8d', label: 'Very Poor', percentage: 0};
    
    const percent = (score / total) * 100;
    
    // Convert percentage to 1-10 scale based on ranges
    if (percent >= 91 && percent <= 100) {
        return {score: 10, color: '#f1c40f', label: 'Perfect', percentage: percent};
    } else if (percent >= 81 && percent <= 90) {
        return {score: 9, color: '#2ecc71', label: 'Excellent', percentage: percent};
    } else if (percent >= 71 && percent <= 80) {
        return {score: 8, color: '#27ae60', label: 'Very Good', percentage: percent};
    } else if (percent >= 61 && percent <= 70) {
        return {score: 7, color: '#e67e22', label: 'Good', percentage: percent};
    } else if (percent >= 51 && percent <= 60) {
        return {score: 6, color: '#d35400', label: 'Above Average', percentage: percent};
    } else if (percent >= 41 && percent <= 50) {
        return {score: 5, color: '#f39c12', label: 'Average', percentage: percent};
    } else if (percent >= 31 && percent <= 40) {
        return {score: 4, color: '#e74c3c', label: 'Below Average', percentage: percent};
    } else if (percent >= 21 && percent <= 30) {
        return {score: 3, color: '#c0392b', label: 'Weak', percentage: percent};
    } else if (percent >= 11 && percent <= 20) {
        return {score: 2, color: '#96281b', label: 'Poor', percentage: percent};
    } else if (percent >= 0 && percent <= 10) {
        return {score: 1, color: '#7f8c8d', label: 'Very Poor', percentage: percent};
    } else {
        // Handle edge cases
        return {score: 1, color: '#7f8c8d', label: 'Error', percentage: percent};
    }
}

// Show HTTPS information modal
function showHTTPSInfo() {
    const httpsText = document.getElementById("httpsText").textContent;
    const isSecure = httpsText.includes("Secure");
    
    let content = '';
    if (isSecure) {
        content = `
            <h3><i class="fas fa-lock" style="color: #2ecc71;"></i> HTTPS - Secure Connection</h3>
            <p>✅ This website uses HTTPS (Hypertext Transfer Protocol Secure).</p>
            <p><strong>What this means:</strong></p>
            <ul>
                <li>All data between your browser and the website is encrypted</li>
                <li>Protects against eavesdropping and man-in-the-middle attacks</li>
                <li>Verifies the website's identity</li>
                <li>Required for modern web security standards</li>
            </ul>
        `;
    } else {
        content = `
            <h3><i class="fas fa-unlock" style="color: #e74c3c;"></i> HTTP - Insecure Connection</h3>
            <p>⚠️ This website uses HTTP (not HTTPS).</p>
            <p><strong>Security Risks:</strong></p>
            <ul>
                <li>❌ Data transmitted in plain text (not encrypted)</li>
                <li>❌ Vulnerable to eavesdropping</li>
                <li>❌ No server authentication</li>
                <li>❌ Modern browsers mark as "Not Secure"</li>
            </ul>
        `;
    }
    
    showInfoModal('HTTPS Information', content);
}

// Show Server information modal
function showServerInfo() {
    const serverText = document.getElementById("serverText").textContent;
    
    const content = `
        <h3><i class="fas fa-server" style="color: #3498db;"></i> Web Server Information</h3>
        <p><strong>Detected Server Header:</strong> ${serverText}</p>
        <p><strong>Note:</strong> Server headers can be modified or hidden for security reasons. Some organizations intentionally hide server information to make attacks more difficult.</p>
    `;
    
    showInfoModal('Server Information', content);
}

// Show Cookie information modal
function showCookieInfo() {
    const cookieText = document.getElementById("cookieText").textContent;
    const hasCookies = cookieText.includes("detected");
    
    let content = '';
    if (hasCookies) {
        content = `
            <h3><i class="fas fa-cookie-bite" style="color: #e67e22;"></i> Cookies Detected</h3>
            <p>🍪 This website uses cookies.</p>
            <p><strong>What are cookies?</strong></p>
            <p>Cookies are small text files stored on your device by websites to remember information about you and your preferences.</p>
        `;
    } else {
        content = `
            <h3><i class="fas fa-cookie" style="color: #2ecc71;"></i> No Cookies Detected</h3>
            <p>✅ This website doesn't appear to set cookies in the initial response headers.</p>
        `;
    }
    
    showInfoModal('Cookie Information', content);
}

// Show information modal
function showInfoModal(title, content) {
    const modal = document.getElementById('infoModal');
    const modalTitle = modal.querySelector('.modal-header h3');
    const modalBody = modal.querySelector('.modal-body');
    
    modalTitle.innerHTML = title;
    modalBody.innerHTML = content;
    modal.style.display = 'block';
}

// MAIN FIX: Updated Scan Website function
async function scanWebsite() {
    const urlInput = document.getElementById("url");
    const url = urlInput.value.trim();
    const scanBtn = document.getElementById("scanBtn");

    if (url === "") {
        showToast("⚠ Please enter a website URL", 'warning');
        return;
    }

    // Validate URL format (simplified)
    if (!url.includes('.')) {
        showToast("❌ Please enter a valid website URL (e.g., example.com)", 'error');
        return;
    }

    // Disable button and show loading
    scanBtn.disabled = true;
    const originalText = scanBtn.innerHTML;
    scanBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Scanning...';
    
    try {
        console.log(`Sending scan request for: ${url}`);
        
        // IMPORTANT: Get CSRF token from cookies
        function getCookie(name) {
            let cookieValue = null;
            if (document.cookie && document.cookie !== '') {
                const cookies = document.cookie.split(';');
                for (let i = 0; i < cookies.length; i++) {
                    const cookie = cookies[i].trim();
                    if (cookie.substring(0, name.length + 1) === (name + '=')) {
                        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                        break;
                    }
                }
            }
            return cookieValue;
        }
        
        const csrfToken = getCookie('csrftoken');
        
        // FIXED: Proper fetch request with CSRF token
        const response = await fetch("/scan/", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json",
                "X-CSRFToken": csrfToken  // Use the CSRF token
            },
            body: JSON.stringify({ url: url })
        });

        console.log(`Response status: ${response.status}`);
        
        // Check if response is JSON
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            const data = await response.json();
            
            if (!response.ok) {
                // Server returned error
                throw new Error(data.error || `HTTP ${response.status}`);
            }
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            console.log("Scan successful, updating UI...");
            updateUI(data);
            showToast("✅ Scan completed successfully!", 'success');
            
        } else {
            // Not JSON response
            const text = await response.text();
            console.error("Non-JSON response:", text.substring(0, 100));
            throw new Error(`Server returned: ${response.status} ${response.statusText}`);
        }
        
    } catch (error) {
        console.error('Scan error details:', error);
        
        let errorMessage = "Scan failed: ";
        
        if (error.message.includes("Failed to fetch")) {
            errorMessage = "❌ Cannot connect to server. Make sure Django is running (python manage.py runserver)";
        } else if (error.message.includes("NetworkError")) {
            errorMessage = "🌐 Network error. Check your internet connection.";
        } else if (error.message.includes("timeout")) {
            errorMessage = "⏱️ Request timeout. The server is taking too long to respond.";
        } else if (error.message.includes("SSL")) {
            errorMessage = "🔒 SSL error. Try http:// instead of https://";
        } else if (error.message.includes("404")) {
            errorMessage = "🔍 Endpoint not found. Check if /scan/ URL is correct.";
        } else if (error.message.includes("403")) {
            errorMessage = "🔐 CSRF verification failed. Try refreshing the page.";
        } else {
            errorMessage = `❌ ${error.message}`;
        }
        
        showToast(errorMessage, 'error');
        
    } finally {
        // Re-enable button
        scanBtn.disabled = false;
        scanBtn.innerHTML = '<i class="fas fa-shield-alt"></i><span>Scan Website</span>';
    }
}

// Update UI After Scan
function updateUI(data) {
    try {
        document.getElementById("report").style.display = "block";

        // Update URL and time
        document.getElementById("scanUrl").textContent = data.final_url || data.url || "Unknown URL";
        document.getElementById("scanTime").textContent = data.time || new Date().toLocaleString();

        // Calculate score if not provided by server
        let scoreInfo;
        if (data.score_value && data.score_color && data.score_label) {
            scoreInfo = {
                score: data.score_value,
                color: data.score_color,
                label: data.score_label,
                percentage: data.percentage || 0,
                description: data.score_description || ""
            };
        } else {
            scoreInfo = calculateScore(data.score || 0, data.total || 10);
        }

        // Update score circle
        const gradeCircle = document.getElementById("gradeCircle");
        gradeCircle.textContent = scoreInfo.score;
        gradeCircle.className = "grade-circle score-" + scoreInfo.score;
        gradeCircle.style.background = scoreInfo.color;
        
        // Update statistics
        const score = data.score || 0;
        const total = data.total || 10;
        const percentage = scoreInfo.percentage || Math.round((score / total) * 100);
        document.getElementById("scoreValue").textContent = score;
        document.getElementById("totalValue").textContent = total;
        document.getElementById("presentCount").textContent = score;

        // Progress bar
        const progressFill = document.getElementById("progressFill");
        progressFill.style.width = percentage + "%";
        progressFill.className = "progress-fill score-" + scoreInfo.score;
        
        // Update score text
        const gradeText = document.getElementById("gradeText");
        gradeText.textContent = scoreInfo.score + "/10 - " + scoreInfo.label;
        gradeText.className = "score-" + scoreInfo.score;
        
        // Update grade label
        document.getElementById("gradeLabel").innerHTML = 
            `Security Score: <strong id="gradeText" class="score-${scoreInfo.score}">${scoreInfo.score}/10 - ${scoreInfo.label}</strong>`;

        // Present Headers
        const presentDiv = document.getElementById("presentHeaders");
        presentDiv.innerHTML = "";
        if (data.present && Object.keys(data.present).length > 0) {
            for (let header in data.present) {
                presentDiv.innerHTML += `
                    <div class="header-item success">
                        <h4>${header}</h4>
                        <p>${truncateHeaderValue(data.present[header])}</p>
                    </div>`;
            }
        } else {
            presentDiv.innerHTML = `
                <div class="header-item">
                    <h4>No security headers found</h4>
                    <p>This website doesn't have any security headers configured</p>
                </div>`;
        }

        // Missing Headers
        const missingDiv = document.getElementById("missingHeaders");
        missingDiv.innerHTML = "";
        if (data.missing && Object.keys(data.missing).length > 0) {
            for (let header in data.missing) {
                missingDiv.innerHTML += `
                    <div class="header-item danger">
                        <h4>${header}</h4>
                        <p>${data.missing[header] || 'Missing security header'}</p>
                    </div>`;
            }
        } else {
            missingDiv.innerHTML = `
                <div class="header-item success">
                    <h4>Excellent! All headers present</h4>
                    <p>This website has all recommended security headers</p>
                </div>`;
        }

        // Update header counts
        const presentCount = data.present ? Object.keys(data.present).length : 0;
        const missingCount = data.missing ? Object.keys(data.missing).length : 0;
        document.getElementById("presentCountHeader").textContent = presentCount;
        document.getElementById("missingCountHeader").textContent = missingCount;

        // Update status indicators
        const httpsIcon = document.getElementById("httpsIcon");
        const httpsText = document.getElementById("httpsText");
        const serverIcon = document.getElementById("serverIcon");
        const serverText = document.getElementById("serverText");
        const cookieIcon = document.getElementById("cookieIcon");
        const cookieText = document.getElementById("cookieText");

        // HTTPS status
        if (data.https) {
            httpsIcon.className = "status-icon";
            httpsIcon.innerHTML = '<i class="fas fa-lock"></i>';
            httpsText.textContent = "Secure (HTTPS)";
        } else {
            httpsIcon.className = "status-icon danger";
            httpsIcon.innerHTML = '<i class="fas fa-unlock"></i>';
            httpsText.textContent = "Not secure (HTTP)";
        }

        // Server info
        serverIcon.innerHTML = '<i class="fas fa-server"></i>';
        serverText.textContent = data.server ? data.server : "Unknown server";
        
        // Cookie info
        cookieIcon.innerHTML = '<i class="fas fa-cookie"></i>';
        const cookies = data.cookies || "None";
        cookieText.textContent = cookies === "None" || !cookies || cookies === "None" ? "No cookies found" : "Cookies detected";

        // Update security recommendations
        updateRecommendations(data, scoreInfo, percentage);
        
        // Store for rescan
        localStorage.setItem('lastScannedUrl', data.url || data.final_url || urlInput.value);
        
    } catch (error) {
        console.error('UI update error:', error);
        showToast("❌ Error displaying scan results", 'error');
    }
}

// Update security recommendations
function updateRecommendations(data, scoreInfo, percentage) {
    const warningsContainer = document.getElementById("warningsText");
    warningsContainer.innerHTML = "";
    
    let recommendations = [];

    // Score-based recommendations
    if (scoreInfo.score >= 9) {
        recommendations.push({
            type: "success",
            text: `🎉 Excellent! Your website has excellent security headers. Score: ${scoreInfo.score}/10`
        });
    } else if (scoreInfo.score >= 7) {
        recommendations.push({
            type: "success",
            text: `👍 Good security configuration. Score: ${scoreInfo.score}/10`
        });
    } else if (scoreInfo.score >= 5) {
        recommendations.push({
            type: "warning",
            text: `⚠ Average security. Consider improving missing headers. Score: ${scoreInfo.score}/10`
        });
    } else {
        recommendations.push({
            type: "danger",
            text: `🚨 Poor security. Important improvements needed. Score: ${scoreInfo.score}/10`
        });
    }

    // Check for HTTPS
    if (!data.https) {
        recommendations.push({
            type: "danger",
            text: "🔓 Enable HTTPS immediately to encrypt all data in transit."
        });
    }

    // Display recommendations
    recommendations.forEach(rec => {
        const iconClass = rec.type === "success" ? "fa-check-circle" : 
                         rec.type === "warning" ? "fa-exclamation-triangle" : 
                         "fa-times-circle";
        
        warningsContainer.innerHTML += `
            <div class="warning-item ${rec.type}">
                <i class="fas ${iconClass}"></i>
                <p>${rec.text}</p>
            </div>
        `;
    });
}

// Rescan function
function rescanWebsite() {
    const lastScannedUrl = localStorage.getItem('lastScannedUrl');
    if (lastScannedUrl) {
        document.getElementById("url").value = lastScannedUrl;
        scanWebsite();
        showToast("🔄 Rescanning website...", 'info');
    } else {
        showToast("ℹ️ No previous scan found", 'warning');
    }
}

// New Scan function
function newScan() {
    document.getElementById("url").value = "";
    document.getElementById("report").style.display = "none";
    document.getElementById("url").focus();
    showToast("🔍 Ready for new scan", 'info');
}

// Clear input function
function clearInput() {
    document.getElementById("url").value = "";
    document.getElementById("clearBtn").style.display = "none";
    showToast("🗑️ Input cleared", 'info');
}

// Initialize modal functionality
function initModal() {
    const modal = document.getElementById('infoModal');
    const closeBtn = modal.querySelector('.close-modal');
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            modal.style.display = 'none';
        }
    });
}

// Event Listeners - This will run when page loads
document.addEventListener("DOMContentLoaded", function() {
    // Initialize modal
    initModal();
    
    // Scan button
    const scanBtn = document.getElementById("scanBtn");
    scanBtn.addEventListener("click", scanWebsite);
    
    // Enter key in input field
    document.getElementById("url").addEventListener("keypress", function(e) {
        if (e.key === "Enter") {
            scanWebsite();
        }
    });
    
    // Clear button visibility
    document.getElementById("url").addEventListener("input", function() {
        const clearBtn = document.getElementById("clearBtn");
        clearBtn.style.display = this.value ? "block" : "none";
    });
    
    // Clear button
    document.getElementById("clearBtn").addEventListener("click", clearInput);
    
    // Rescan button
    document.getElementById("rescanBtn").addEventListener("click", rescanWebsite);
    
    // New Scan button
    document.getElementById("newScanBtn").addEventListener("click", newScan);
    
    // Example links click handlers
    document.querySelectorAll(".example-link").forEach(link => {
        link.addEventListener("click", function() {
            fillExample(this.textContent);
        });
    });
    
    // Welcome message
    setTimeout(() => {
        showToast("🔐 Welcome to Security Headers Scanner! Try scanning example.com", 'info');
    }, 1000);
});