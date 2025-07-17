// Test script to verify PDF loading
async function testPDFLoading() {
    console.log('🧪 Testing PDF loading...');

    // Check if PDF.js is loaded
    if (typeof window.pdfjsLib === 'undefined') {
        console.log('❌ PDF.js not loaded globally');
    } else {
        console.log('✅ PDF.js loaded globally');
    }

    // Test a simple PDF fetch
    const testFiles = [
        'Mani jan 29_converted.pdf',
        '10099654496204004.pdf',
        'diva pad.pdf'
    ];

    for (const filename of testFiles) {
        try {
            const url = `http://localhost:8000/api/file?filename=${encodeURIComponent(filename)}`;
            console.log(`🔍 Testing PDF: ${filename}`);
            console.log(`🔍 URL: ${url}`);

            const response = await fetch(url);
            console.log(`📊 Response status: ${response.status}`);
            console.log(`📊 Response headers:`, [...response.headers.entries()]);

            if (response.ok) {
                const blob = await response.blob();
                console.log(`✅ PDF loaded successfully: ${filename}`);
                console.log(`📏 File size: ${blob.size} bytes`);
                console.log(`📄 Content type: ${blob.type}`);

                // Try to load it with PDF.js
                if (window.pdfjsLib) {
                    try {
                        const pdf = await window.pdfjsLib.getDocument(url).promise;
                        console.log(`✅ PDF.js loaded successfully: ${filename}`);
                        console.log(`📄 Number of pages: ${pdf.numPages}`);
                    } catch (pdfError) {
                        console.error(`❌ PDF.js loading failed for ${filename}:`, pdfError);
                    }
                }

                break; // Found a working PDF, stop testing
            } else {
                console.error(`❌ Failed to load ${filename}: ${response.status}`);
            }
        } catch (error) {
            console.error(`❌ Error testing ${filename}:`, error);
        }
    }
}

// Run the test
testPDFLoading();
