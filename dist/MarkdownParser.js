"use strict";
const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;
let isCodeBlock = false;
let isInlineCode = false;
let buffer = "";
let currentElement = null;
let currentContainer = null;
// Do not edit this method
function runStream() {
    currentContainer = document.getElementById('markdownContainer');
    // this randomly split the markdown into tokens between 2 and 20 characters long
    // simulates the behavior of an ml model thats giving you weirdly chunked tokens
    const tokens = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        const token = remainingMarkdown.slice(0, tokenLength);
        tokens.push(token);
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }
    const toCancel = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        }
        else {
            clearInterval(toCancel);
        }
    }, 20);
}
/*
Please edit the addToken method to support at least inline codeblocks and codeblocks. Feel free to add any other methods you need.
This starter code does token streaming with no styling right now. Your job is to write the parsing logic to make the styling work.

Note: don't be afraid of using globals for state. For this challenge, speed is preferred over cleanliness.
 */
function addToken(token) {
    var _a;
    if (!currentContainer)
        return;
    buffer += token;
    while (buffer.length > 0) {
        if (/[#*`-]$/.test(buffer)) {
            const trailing = ((_a = buffer.match(/([#*`-]+)$/)) === null || _a === void 0 ? void 0 : _a[0]) || "";
            if (trailing.length < 7)
                break;
        }
        // --- 2. CODE BLOCKS (```) ---
        if (buffer.startsWith('```')) {
            toggleState('codeblock', 'pre', { backgroundColor: '#f5f5f5', padding: '10px', display: 'block', fontFamily: 'monospace' });
            buffer = buffer.slice(3);
            continue;
        }
        // --- 3. INLINE CODE (`) ---
        if (buffer.startsWith('`')) {
            if (!isCodeBlock)
                toggleState('inlinecode', 'code', { backgroundColor: '#eee', padding: '2px 4px' });
            else
                appendText('`');
            buffer = buffer.slice(1);
            continue;
        }
        if (!isCodeBlock && !isInlineCode) {
            // --- 4. HEADINGS (#) ---
            const headingMatch = buffer.match(/^(#{1,6})\s/);
            if (headingMatch) {
                const level = headingMatch[1].length;
                const hTag = `h${level}`;
                const el = document.createElement(hTag);
                el.style.margin = '0';
                currentContainer.appendChild(el);
                currentElement = el;
                buffer = buffer.slice(headingMatch[0].length);
                continue;
            }
            // --- 5. BOLD (**) ---
            if (buffer.startsWith('**')) {
                toggleState('bold', 'strong');
                buffer = buffer.slice(2);
                continue;
            }
            // --- 6. ITALICS (*) ---
            if (buffer.startsWith('*')) {
                toggleState('italic', 'em');
                buffer = buffer.slice(1);
                continue;
            }
            // --- 7. LISTS (* or - at start of line) ---
            if (buffer.startsWith('* ') || buffer.startsWith('- ')) {
                const li = document.createElement('li');
                li.style.paddingLeft = '20px';
                li.innerText = '';
                li.style.margin = '0';
                currentContainer.appendChild(li);
                currentElement = li;
                buffer = buffer.slice(2);
                continue;
            }
            // --- 8. NEWLINES ---
            if (buffer.startsWith('\n')) {
                currentElement = null; // Reset context on newline
                currentContainer.appendChild(document.createElement('br'));
                buffer = buffer.slice(1);
                continue;
            }
        }
        // --- 9. DEFAULT TEXT ---
        const nextControlChar = buffer.search(/[#*`\n-]/);
        const endIdx = nextControlChar === -1 ? buffer.length : (nextControlChar === 0 ? 1 : nextControlChar);
        appendText(buffer.slice(0, endIdx));
        buffer = buffer.slice(endIdx);
    }
}
function toggleState(type, tag, styles = {}) {
    const isClosing = (type === 'codeblock' && isCodeBlock) ||
        (type === 'inlinecode' && isInlineCode);
    if (currentElement && currentElement.tagName.toLowerCase() === tag) {
        currentElement = null;
    }
    else {
        const el = document.createElement(tag);
        Object.assign(el.style, styles);
        currentContainer.appendChild(el);
        currentElement = el;
        if (type === 'codeblock')
            isCodeBlock = true;
        if (type === 'inlinecode')
            isInlineCode = true;
    }
    if (isClosing) {
        if (type === 'codeblock')
            isCodeBlock = false;
        if (type === 'inlinecode')
            isInlineCode = false;
        currentElement = null;
    }
}
function appendText(text) {
    if (!text)
        return;
    if (currentElement) {
        currentElement.appendChild(document.createTextNode(text));
    }
    else {
        currentContainer.appendChild(document.createTextNode(text));
    }
}
//# sourceMappingURL=MarkdownParser.js.map