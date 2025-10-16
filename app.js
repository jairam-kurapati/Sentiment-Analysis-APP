// Sentiment Analysis Configuration
const POSITIVE_KEYWORDS = [
    'excellent', 'amazing', 'fantastic', 'great', 'brilliant', 'outstanding',
    'wonderful', 'good', 'love', 'perfect', 'best', 'awesome', 'incredible',
    'superb', 'enjoyed', 'recommend', 'beautiful', 'compelling', 'engaging',
    'impressive', 'marvelous', 'spectacular', 'stunning', 'remarkable'
];

const NEGATIVE_KEYWORDS = [
    'terrible', 'awful', 'horrible', 'worst', 'bad', 'hate', 'boring',
    'disappointing', 'waste', 'poor', 'dull', 'annoying', 'stupid', 'pathetic',
    'regret', 'disaster', 'weak', 'mediocre', 'bland', 'uninspiring', 'tedious'
];

const STOPWORDS = [
    'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
    'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
    'to', 'was', 'will', 'with', 'they', 'them', 'this', 'have', 'had',
    'but', 'not', 'or', 'you', 'your', 'we', 'our', 'i', 'my', 'me'
];

// Global state for results
let currentAnalysisResults = null;

// Navigation functionality
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav links
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    // Show target section
    document.getElementById(sectionId).classList.add('active');
    
    // Add active class to clicked nav link
    event.target.classList.add('active');
    
    // Initialize chart if showing dataset section
    if (sectionId === 'dataset') {
        setTimeout(() => {
            initializeChart();
        }, 100);
    }
}

// Text preprocessing function
function preprocessText(text) {
    // Convert to lowercase
    let processed = text.toLowerCase();
    
    // Remove HTML tags and URLs (simulated)
    processed = processed.replace(/<[^>]*>/g, ' ');
    processed = processed.replace(/https?:\/\/[^\s]+/g, ' ');
    
    // Remove punctuation and numbers
    processed = processed.replace(/[^a-z\s]/g, ' ');
    
    // Tokenization (split into words)
    let words = processed.split(/\s+/).filter(word => word.length > 0);
    
    // Remove stopwords
    words = words.filter(word => !STOPWORDS.includes(word));
    
    // Remove short words (< 3 characters)
    words = words.filter(word => word.length >= 3);
    
    return words;
}

// Sentiment analysis function
function performSentimentAnalysis(text) {
    if (!text.trim()) {
        return {
            sentiment: 'neutral',
            confidence: 0,
            positiveProb: 0.5,
            negativeProb: 0.5,
            processedText: '',
            keywordsFound: { positive: [], negative: [] }
        };
    }
    
    const words = preprocessText(text);
    const processedText = words.join(' ');
    
    let positiveScore = 0;
    let negativeScore = 0;
    let positiveKeywords = [];
    let negativeKeywords = [];
    
    // Count positive and negative words
    words.forEach(word => {
        if (POSITIVE_KEYWORDS.includes(word)) {
            positiveScore += 1;
            if (!positiveKeywords.includes(word)) {
                positiveKeywords.push(word);
            }
        }
        if (NEGATIVE_KEYWORDS.includes(word)) {
            negativeScore += 1;
            if (!negativeKeywords.includes(word)) {
                negativeKeywords.push(word);
            }
        }
    });
    
    // Calculate sentiment and confidence
    const totalScore = positiveScore + negativeScore;
    let sentiment, confidence, positiveProb, negativeProb;
    
    if (totalScore === 0) {
        // No sentiment keywords found - classify as neutral with low confidence
        sentiment = 'neutral';
        confidence = 0.3;
        positiveProb = 0.5;
        negativeProb = 0.5;
    } else {
        // Calculate probabilities based on keyword scores
        positiveProb = positiveScore / totalScore;
        negativeProb = negativeScore / totalScore;
        
        // Determine sentiment
        if (positiveScore > negativeScore) {
            sentiment = 'positive';
        } else if (negativeScore > positiveScore) {
            sentiment = 'negative';
        } else {
            sentiment = 'neutral';
        }
        
        // Calculate confidence based on the difference and total keywords
        const scoreDifference = Math.abs(positiveScore - negativeScore);
        const baseConfidence = Math.min(totalScore / 5, 1); // Max confidence with 5+ keywords
        const differenceBonus = scoreDifference / totalScore;
        confidence = Math.min(baseConfidence * (0.6 + 0.4 * differenceBonus), 0.95);
    }
    
    return {
        sentiment: sentiment,
        confidence: confidence,
        positiveProb: positiveProb,
        negativeProb: negativeProb,
        processedText: processedText,
        keywordsFound: {
            positive: positiveKeywords,
            negative: negativeKeywords
        }
    };
}

// Character count update
function updateCharCount() {
    const textarea = document.getElementById('reviewText');
    const charCount = document.getElementById('charCount');
    charCount.textContent = textarea.value.length;
}

// Analyze sentiment function
function analyzeSentiment() {
    const textarea = document.getElementById('reviewText');
    const text = textarea.value.trim();
    
    if (!text) {
        alert('Please enter some text to analyze.');
        return;
    }
    
    // Show loading state
    const button = document.getElementById('analyzeBtn');
    button.classList.add('loading');
    button.disabled = true;
    
    // Simulate processing time
    setTimeout(() => {
        // Perform analysis
        const results = performSentimentAnalysis(text);
        currentAnalysisResults = results;
        
        // Display results
        displayResults(results);
        
        // Hide loading state
        button.classList.remove('loading');
        button.disabled = false;
        
        // Show results section
        document.getElementById('results').classList.remove('hidden');
    }, 1500);
}

// Display results function
function displayResults(results) {
    // Update sentiment badge
    const sentimentBadge = document.getElementById('sentimentBadge');
    sentimentBadge.textContent = results.sentiment.charAt(0).toUpperCase() + results.sentiment.slice(1);
    sentimentBadge.className = `sentiment-badge ${results.sentiment}`;
    
    // Update confidence
    const confidenceValue = document.getElementById('confidenceValue');
    const confidenceBar = document.getElementById('confidenceBar');
    const confidencePercent = (results.confidence * 100).toFixed(1);
    confidenceValue.textContent = `${confidencePercent}%`;
    
    // Animate confidence bar
    setTimeout(() => {
        confidenceBar.style.width = `${confidencePercent}%`;
    }, 100);
    
    // Update probability breakdown
    const positiveProb = document.getElementById('positiveProb');
    const negativeProb = document.getElementById('negativeProb');
    const positiveBar = document.getElementById('positiveBar');
    const negativeBar = document.getElementById('negativeBar');
    
    const positivePct = (results.positiveProb * 100).toFixed(1);
    const negativePct = (results.negativeProb * 100).toFixed(1);
    
    positiveProb.textContent = `${positivePct}%`;
    negativeProb.textContent = `${negativePct}%`;
    
    // Animate probability bars
    setTimeout(() => {
        positiveBar.style.width = `${positivePct}%`;
        negativeBar.style.width = `${negativePct}%`;
    }, 200);
    
    // Update processed text preview
    const processedPreview = document.getElementById('processedPreview');
    const previewText = results.processedText || 'No significant words found after preprocessing';
    processedPreview.textContent = previewText;
}

// Initialize chart for dataset distribution
function initializeChart() {
    const ctx = document.getElementById('distributionChart');
    if (!ctx || ctx.chart) return; // Prevent duplicate charts
    
    const chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Positive Reviews', 'Negative Reviews', 'Training Set', 'Test Set'],
            datasets: [{
                label: 'Dataset Distribution',
                data: [125, 125, 200, 50],
                backgroundColor: [
                    '#1FB8CD',
                    '#FFC185', 
                    '#B4413C',
                    '#5D878F'
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
    
    // Store chart reference to prevent duplicates
    ctx.chart = chart;
}

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Character count listener
    const textarea = document.getElementById('reviewText');
    if (textarea) {
        textarea.addEventListener('input', updateCharCount);
    }
    
    // Initialize chart if on dataset section
    if (document.getElementById('dataset').classList.contains('active')) {
        setTimeout(() => {
            initializeChart();
        }, 100);
    }
    
    // Add keyboard shortcut for analysis
    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            if (document.getElementById('analyze').classList.contains('active')) {
                analyzeSentiment();
            }
        }
    });
});

// Sample text insertion for demo purposes
function insertSampleText(type) {
    const textarea = document.getElementById('reviewText');
    const sampleTexts = {
        positive: "This movie is absolutely fantastic! The acting is outstanding and the storyline is incredibly engaging. I loved every minute of it - the cinematography is beautiful and the characters are wonderfully developed. Highly recommend this excellent film!",
        negative: "This movie was terrible and completely disappointing. The acting was awful and the plot was boring throughout. Poor direction and weak character development made it a waste of time. I regret watching this horrible film."
    };
    
    if (textarea && sampleTexts[type]) {
        textarea.value = sampleTexts[type];
        updateCharCount();
    }
}

// Export functions for global access
window.showSection = showSection;
window.analyzeSentiment = analyzeSentiment;
window.insertSampleText = insertSampleText;