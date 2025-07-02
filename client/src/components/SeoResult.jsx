import React from 'react';

const SeoResult = ({ result }) => {
    return (
        <div>
            <h3>SEO Analysis Result</h3>
            <pre>{JSON.stringify(result, null, 2)}</pre>
        </div>
    );
};

export default SeoResult;
