import { getPdfThumbnail } from './pdfUtils';

describe('getPdfThumbnail', () => {
    it('should return a data URL for a valid PDF file', async () => {
        // Mock a simple PDF file as a Blob
        const blob = new Blob([
            '%PDF-1.4\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>\nendobj\nxref\n0 4\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000117 00000 n \ntrailer\n<< /Size 4 /Root 1 0 R >>\nstartxref\n178\n%%EOF'
        ], { type: 'application/pdf' });
        const file = new File([blob], 'test.pdf', { type: 'application/pdf' });
        // This will likely fail in a Node environment, but will work in a browser-like environment
        await expect(getPdfThumbnail(file)).resolves.toMatch(/^data:image\//);
    });
});
