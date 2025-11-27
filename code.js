figma.showUI(__html__, {
  themeColors: true,
  width: 360,
  height: 420
});

const STYLE_MATCHERS = {
  bold: (style) =>
    style.includes('bold') &&
    !style.includes('semi') &&
    !style.includes('demi'),
  semibold: (style) => style.includes('semi') || style.includes('demi'),
  medium: (style) => style.includes('medium'),
  italic: (style) => style.includes('italic') || style.includes('oblique')
};

function collectTextNodes(nodes) {
  const collected = [];

  const visit = (nodeArray) => {
    for (const node of nodeArray) {
      if (node.type === 'TEXT') {
        collected.push(node);
        continue;
      }

      if ('children' in node) {
        visit(node.children);
      }
    }
  };

  visit(nodes);
  return collected;
}

async function loadFontsForNode(node) {
  const fontNames = node.getRangeAllFontNames(0, node.characters.length);
  for (const font of fontNames) {
    await figma.loadFontAsync(font);
  }
}

function hexToPaint(hex) {
  const normalized = hex.replace('#', '').trim();
  if (normalized.length !== 6) {
    throw new Error('Please provide a 6-digit hex color.');
  }
  const r = parseInt(normalized.slice(0, 2), 16) / 255;
  const g = parseInt(normalized.slice(2, 4), 16) / 255;
  const b = parseInt(normalized.slice(4, 6), 16) / 255;
  return {
    type: 'SOLID',
    color: { r, g, b }
  };
}

function segmentMatchesStyle(segment, targetStyle) {
  const matcher = STYLE_MATCHERS[targetStyle];
  if (!matcher) {
    return false;
  }
  if (
    segment.fontName === figma.mixed ||
    !segment.fontName ||
    !segment.fontName.style
  ) {
    return false;
  }
  return matcher(segment.fontName.style.toLowerCase());
}

async function colorizeSelection(targetStyle, hexColor) {
  const selection = figma.currentPage.selection;
  const textNodes = collectTextNodes(selection);

  if (!textNodes.length) {
    figma.notify('Select text layers to recolor styled text.');
    return { updatedNodes: 0, updatedRanges: 0 };
  }

  const paint = hexToPaint(hexColor);
  let updatedNodes = 0;
  let updatedRanges = 0;

  for (const node of textNodes) {
    await loadFontsForNode(node);
    const segments = node.getStyledTextSegments(['fontName', 'fills']);
    let nodeUpdated = false;

    for (const segment of segments) {
      if (segmentMatchesStyle(segment, targetStyle)) {
        node.setRangeFills(segment.start, segment.end, [paint]);
        updatedRanges += 1;
        nodeUpdated = true;
      }
    }

    if (nodeUpdated) {
      updatedNodes += 1;
    }
  }

  if (!updatedRanges) {
    figma.notify('No matching styled text found in the selection.');
  } else {
    figma.notify(
      `Recolored ${updatedRanges} ${targetStyle} range${updatedRanges === 1 ? '' : 's'}.`
    );
  }

  return { updatedNodes, updatedRanges };
}

function notifySelectionDetails() {
  const textNodes = collectTextNodes(figma.currentPage.selection);
  figma.ui.postMessage({
    type: 'selection-count',
    count: textNodes.length
  });
}

figma.on('selectionchange', () => {
  notifySelectionDetails();
});

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'apply-color') {
    try {
      const result = await colorizeSelection(msg.style, msg.color);
      figma.ui.postMessage({
        type: 'apply-complete',
        updatedNodes: result.updatedNodes,
        updatedRanges: result.updatedRanges
      });
    } catch (error) {
      figma.notify(error.message);
      figma.ui.postMessage({ type: 'apply-error', message: error.message });
    }
  } else if (msg.type === 'close') {
    figma.closePlugin();
  }
};

notifySelectionDetails();

