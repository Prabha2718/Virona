/**
 * PDF Error Handling Utilities
 * Provides standardized error handling for PDF loading and rendering operations
 */

export class PDFError extends Error {
    constructor(message, code, originalError = null) {
        super(message);
        this.name = 'PDFError';
        this.code = code;
        this.originalError = originalError;
        this.timestamp = new Date().toISOString();
    }
}

export const ERROR_CODES = {
    FETCH_FAILED: 'FETCH_FAILED',
    CORS_ERROR: 'CORS_ERROR',
    INVALID_PDF: 'INVALID_PDF',
    NETWORK_ERROR: 'NETWORK_ERROR',
    TIMEOUT_ERROR: 'TIMEOUT_ERROR',
    PERMISSION_DENIED: 'PERMISSION_DENIED',
    FILE_NOT_FOUND: 'FILE_NOT_FOUND',
    PARSE_ERROR: 'PARSE_ERROR'
};

export const ERROR_MESSAGES = {
    [ERROR_CODES.FETCH_FAILED]: 'Failed to fetch PDF file',
    [ERROR_CODES.CORS_ERROR]: 'Cross-origin request blocked. Check CORS headers.',
    [ERROR_CODES.INVALID_PDF]: 'The file is not a valid PDF document',
    [ERROR_CODES.NETWORK_ERROR]: 'Network connection error',
    [ERROR_CODES.TIMEOUT_ERROR]: 'Request timed out',
    [ERROR_CODES.PERMISSION_DENIED]: 'Access denied to PDF file',
    [ERROR_CODES.FILE_NOT_FOUND]: 'PDF file not found',
    [ERROR_CODES.PARSE_ERROR]: 'Failed to parse PDF document'
};

/**
 * Determines the error type based on the error object
 * @param {Error} error - The original error
 * @returns {string} - Error code
 */
export const getErrorCode = (error) => {
    if (!error) return ERROR_CODES.PARSE_ERROR;

    const message = error.message?.toLowerCase() || '';
    const name = error.name?.toLowerCase() || '';

    // Network and fetch errors
    if (message.includes('fetch') || message.includes('network')) {
        return ERROR_CODES.NETWORK_ERROR;
    }

    // CORS errors
    if (message.includes('cors') || message.includes('cross-origin')) {
        return ERROR_CODES.CORS_ERROR;
    }

    // HTTP status errors
    if (message.includes('404') || message.includes('not found')) {
        return ERROR_CODES.FILE_NOT_FOUND;
    }

    if (message.includes('403') || message.includes('forbidden')) {
        return ERROR_CODES.PERMISSION_DENIED;
    }

    // PDF-specific errors
    if (message.includes('pdf') && (message.includes('invalid') || message.includes('corrupt'))) {
        return ERROR_CODES.INVALID_PDF;
    }

    // Timeout errors
    if (message.includes('timeout') || name.includes('timeout')) {
        return ERROR_CODES.TIMEOUT_ERROR;
    }

    // Default to fetch failed
    return ERROR_CODES.FETCH_FAILED;
};

/**
 * Creates a user-friendly error message
 * @param {Error} error - The original error
 * @returns {string} - User-friendly error message
 */
export const getErrorMessage = (error) => {
    const code = getErrorCode(error);
    const baseMessage = ERROR_MESSAGES[code] || 'An unknown error occurred';

    // Add specific context if available
    if (error?.message && process.env.NODE_ENV === 'development') {
        return `${baseMessage}: ${error.message}`;
    }

    return baseMessage;
};

/**
 * Creates a PDFError from a generic error
 * @param {Error} error - The original error
 * @param {string} context - Additional context about where the error occurred
 * @returns {PDFError} - Standardized PDF error
 */
export const createPDFError = (error, context = '') => {
    const code = getErrorCode(error);
    const message = getErrorMessage(error);
    const fullMessage = context ? `${context}: ${message}` : message;

    return new PDFError(fullMessage, code, error);
};

/**
 * Logs error information for debugging
 * @param {Error} error - The error to log
 * @param {string} context - Additional context
 */
export const logError = (error, context = '') => {
    const timestamp = new Date().toISOString();
    const errorInfo = {
        timestamp,
        context,
        message: error?.message,
        name: error?.name,
        stack: error?.stack,
        code: error?.code || getErrorCode(error)
    };

    console.group(`🚨 PDF Error - ${timestamp}`);
    console.error('Error Details:', errorInfo);
    if (context) console.log('Context:', context);
    if (error?.originalError) {
        console.log('Original Error:', error.originalError);
    }
    console.groupEnd();
};

/**
 * Retry utility with exponential backoff
 * @param {Function} fn - Function to retry
 * @param {number} maxRetries - Maximum number of retries
 * @param {number} baseDelay - Base delay in milliseconds
 * @returns {Promise} - Result of the function or final error
 */
export const retryWithBackoff = async (fn, maxRetries = 3, baseDelay = 1000) => {
    let lastError;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;

            if (attempt < maxRetries) {
                const delay = baseDelay * Math.pow(2, attempt);
                console.log(`Retry attempt ${attempt + 1}/${maxRetries} after ${delay}ms`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }

    throw createPDFError(lastError, `Failed after ${maxRetries + 1} attempts`);
};

/**
 * Validates if a URL is accessible for PDF loading
 * @param {string} url - URL to validate
 * @returns {Promise<boolean>} - Whether the URL is accessible
 */
export const validatePDFUrl = async (url) => {
    try {
        const response = await fetch(url, {
            method: 'HEAD',
            mode: 'cors',
            credentials: 'omit'
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const contentType = response.headers.get('content-type');
        if (contentType && !contentType.includes('application/pdf')) {
            console.warn('URL does not return PDF content type:', contentType);
        }

        return true;
    } catch (error) {
        logError(error, 'PDF URL validation');
        return false;
    }
};

export default {
    PDFError,
    ERROR_CODES,
    ERROR_MESSAGES,
    getErrorCode,
    getErrorMessage,
    createPDFError,
    logError,
    retryWithBackoff,
    validatePDFUrl
};
