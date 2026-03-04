import '../../setNonce';
import React from 'react';
import _ from 'lodash';
import dompurify from 'dompurify';
import('./Widget.css');

// Configure DOMPurify once so it keeps nonce attributes.
// This does NOT make it keep <style> tags from untrusted HTML –
// it only says "if a tag survives, don't strip its nonce attribute".
dompurify.setConfig({
    ADD_ATTR: ['nonce'],
});

function sanitizeWithNonceStyles(dirtyHtml) {
    const nonce = __webpack_nonce__;
    const tmp = document.createElement('div');

    // First pass: sanitize but allow style attributes so we can extract them
    tmp.innerHTML = dompurify.sanitize(dirtyHtml, {
        // If DOMPurify was configured to forbid style attrs globally,
        // this local call can be adjusted (e.g. ALLOWED_ATTR) to let them through.
    });

    let css = '';
    let i = 0;
    tmp.querySelectorAll('[style]').forEach(el => {
        const styleText = el.getAttribute('style');
        if (!styleText) return;

        const className = `cspgen_${i++}`;
        el.removeAttribute('style');
        el.classList.add(className);

        // NOTE: in real code you would harden/escape this CSS text further
        css += `.${className}{${styleText}}\n`;
    });

    if (css) {
        const styleEl = document.createElement('style');
        if (nonce) {
            styleEl.setAttribute('nonce', nonce);
        }
        styleEl.textContent = css;
        document.head.appendChild(styleEl);
    }

    // Second pass: sanitize again; at this point there are no inline style attrs
    return dompurify.sanitize(tmp.innerHTML);
}

export default function Widget() {
    const thirdPartyHtml = `
	        <div style="background-color: #f0f8ff; padding: 20px; border-radius: 8px; border: 2px solid #4a90e2">
	            <h2 style="color: #2c3e50; font-size: 24px; font-weight: bold; margin-bottom: 15px">
	                Third-Party Widget Dashboard
	            </h2>
	            <div style="display: flex; gap: 15px; margin-bottom: 20px">
	                <div style="background-color: #e8f5e9; padding: 15px; border-radius: 5px; flex: 1">
	                    <h3 style="color: #2e7d32; font-size: 18px; margin-bottom: 10px">Active Users</h3>
	                    <p style="font-size: 32px; font-weight: bold; color: #1b5e20">1,234</p>
	                </div>
	                <div style="background-color: #fff3e0; padding: 15px; border-radius: 5px; flex: 1">
	                    <h3 style="color: #e65100; font-size: 18px; margin-bottom: 10px">Revenue</h3>
	                    <p style="font-size: 32px; font-weight: bold; color: #bf360c">$45.6K</p>
	                </div>
	            </div>
	            <ul style="margin: 0; padding-left: 20px">
	                <li style="color: #555; margin-bottom: 8px; font-size: 14px">
	                    <strong style="color: #333">Feature A:</strong>
	                    <span style="color: #4caf50">Active</span>
	                </li>
	                <li style="color: #555; margin-bottom: 8px; font-size: 14px">
	                    <strong style="color: #333">Feature B:</strong>
	                    <span style="color: #ff9800">Pending</span>
	                </li>
	                <li style="color: #555; margin-bottom: 8px; font-size: 14px">
	                    <strong style="color: #333">Feature C:</strong>
	                    <span style="color: #f44336">Disabled</span>
	                </li>
	            </ul>
	            <div style="margin-top: 20px; padding: 10px; background-color: #e3f2fd; border-left: 4px solid #2196f3">
	                <p style="margin: 0; color: #1565c0; font-size: 14px">
	                    ℹ️ This widget demonstrates safe inline style handling with CSP
	                </p>
	            </div>
	        </div>
	`;
    // dompurify.sanitize(thirdPartyHtml);
    // return null;

    const safeHtml = sanitizeWithNonceStyles(thirdPartyHtml);

    return (
        <div className="header-widget" data-e2e="HEADER_APP__WIDGET">
            <div dangerouslySetInnerHTML={{ __html: safeHtml }} />
        </div>
    );
}
