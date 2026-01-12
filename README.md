# Markdown Streaming Parser

A streaming markdown parser that renders markdown content in real-time as tokens arrive, simulating the behavior of an ML model output stream.

## Overview

This project implements a token-by-token markdown parser that can handle streaming input and render formatted content progressively. The parser is designed to be optimistic - it immediately applies styling as soon as markdown syntax is detected, rather than waiting for complete tokens.

## Features

### Currently Supported Markdown Elements

- **Headings** (`#` to `######`) - All six levels of headings
- **Code Blocks** (` ``` `) - Multi-line code blocks with styling
- **Inline Code** (`` ` ``) - Inline code snippets
- **Bold Text** (`**text**`) - Bold formatting
- **Italic Text** (`*text*`) - Italic formatting
- **Lists** (`*` or `-` at start of line) - Bullet points
- **Line Breaks** - Newline handling

## How It Works

### Streaming Simulation

The `runStream()` function simulates an ML model's token output by:
1. Randomly splitting the markdown into chunks of 2-20 characters
2. Emitting these chunks at 20ms intervals
3. Passing each token to the `addToken()` function for processing

### Parser Design

The parser uses a **buffer-based approach** with the following key components:

#### State Variables
- `buffer`: Accumulates incoming tokens until enough context is available to make parsing decisions
- `isCodeBlock`: Tracks whether we're currently inside a code block
- `isInlineCode`: Tracks whether we're currently inside inline code
- `currentElement`: Points to the DOM element currently being filled
- `currentContainer`: The root container for all rendered content

#### Token Processing Flow

1. **Token Buffering**: Incoming tokens are added to a buffer
2. **Lookahead Protection**: The parser holds back trailing special characters (up to 6) to avoid premature decisions
3. **Pattern Matching**: The parser checks for markdown patterns in order of precedence
4. **DOM Manipulation**: Matching patterns trigger DOM element creation/updates
5. **Buffer Consumption**: Processed characters are removed from the buffer

### Key Implementation Details

**Optimistic Rendering**: When the parser sees `` ` ``, it immediately creates a `<code>` element rather than waiting for the closing backtick. This ensures users see `` `print("hello wor` `` instead of `` `print("hello wor ``.

**Selection Support**: The parser appends to existing DOM nodes rather than replacing the entire DOM, allowing users to select and copy text as it streams in.

**Context Awareness**: Code blocks disable certain markdown features (like inline code backticks become literal text inside code blocks).

## Code Structure

### Main Functions

**`runStream()`**
- Entry point that initiates the streaming simulation
- Splits markdown into random token chunks
- Sets up interval-based token emission

**`addToken(token: string)`**
- Core parsing logic
- Handles token buffering and pattern matching
- Manages the parsing state machine
- Creates and updates DOM elements

**`toggleState(type, tag, styles)`**
- Helper function for toggling formatting states
- Creates styled DOM elements
- Manages opening/closing of inline formatting

**`appendText(text)`**
- Appends plain text to the current element or container
- Handles text node creation

## Usage

Simply call `runStream()` to start the streaming markdown renderer:

```javascript
runStream();
```

The parser will automatically render the markdown content from `blogpostMarkdown` into the DOM element with id `markdownContainer`.

## Design Philosophy

1. **Speed over cleanliness**: Global state variables are used for performance
2. **Progressive rendering**: Content appears as soon as possible
3. **User interaction**: Maintain DOM structure to support text selection
4. **Optimistic parsing**: Apply formatting immediately when patterns are detected

## Known Issues

### Bug: Double Line Breaks After Headings

**Description**: After headings, any content other than normal text produces an unwanted double line break.

**Root Cause**: The newline handler always adds a `<br>` tag after every `\n`, but block-level elements like headings (`<h1>` - `<h6>`) and code blocks (`<pre>`) already have natural spacing through CSS. This results in:
```html
<h2>Setup</h2>
<br>
<br>  <!-- Unwanted extra break -->
<pre>git clone</pre>
```

**Impact**: Affects any block-level element following a heading (code blocks, lists, other headings, etc.)
