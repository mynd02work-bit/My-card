/**
 * Parse a standard Google Sheets share link into a direct CSV export link
 * @param {string} url - Google Sheet URL
 * @returns {string|null} - CSV export URL or null if invalid
 */
export function getCSVUrl(url) {
  try {
    const sheetIdMatch = url.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (!sheetIdMatch) return null;
    
    const spreadsheetId = sheetIdMatch[1];
    const gidMatch = url.match(/[#&]gid=([0-9]+)/);
    const gid = gidMatch ? gidMatch[1] : null;
    
    let csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv`;
    if (gid) {
      csvUrl += `&gid=${gid}`;
    }
    
    return csvUrl;
  } catch (error) {
    console.error('Lỗi định dạng link Google Sheet:', error);
    return null;
  }
}

/**
 * Character-by-character CSV parser to handle quotes, commas, and line breaks correctly
 * @param {string} text - Raw CSV content
 * @returns {Array<Array<string>>} - Parsed rows
 */
function parseCSV(text) {
  const lines = [];
  let row = [""];
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const next = text[i + 1];

    if (c === '"') {
      if (inQuotes && next === '"') {
        // Escaped double quote inside quotes
        row[row.length - 1] += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (c === ',') {
      if (inQuotes) {
        row[row.length - 1] += c;
      } else {
        row.push("");
      }
    } else if (c === '\r' || c === '\n') {
      if (inQuotes) {
        row[row.length - 1] += c;
      } else {
        if (c === '\r' && next === '\n') {
          i++; // skip LF after CR
        }
        lines.push(row.map(cell => cell.trim()));
        row = [""];
      }
    } else {
      row[row.length - 1] += c;
    }
  }

  // Handle final row if text didn't end with a newline
  if (row.length > 1 || row[0] !== "") {
    lines.push(row.map(cell => cell.trim()));
  }

  return lines;
}

/**
 * Map CSV rows to a standardized list of Chinese Flashcard items
 * @param {string} csvText - Raw CSV text
 * @returns {Array<object>} - List of mapped word objects
 */
export function mapCSVData(csvText) {
  const rows = parseCSV(csvText);
  if (rows.length < 2) return []; // Require header + at least one content row

  const headers = rows[0].map(h => h.toLowerCase().trim());
  
  // Dynamic column mapping based on headers
  // - hanziIdx: matches 'chữ hán', 'hanzi', 'chữ', but NOT 'hán việt'
  let hanziIdx = headers.findIndex(h => (h.includes('hán') || h.includes('hanzi') || h.includes('chữ') || h.includes('tự') || h === 'từ vựng') && !h.includes('việt'));
  
  // - pinyinIdx: matches 'pinyin', 'phiên âm', 'âm'
  let pinyinIdx = headers.findIndex(h => h.includes('pinyin') || h.includes('phiên âm') || h.includes('âm'));
  
  // - typeIdx: matches 'loại', 'từ loại', 'type'
  let typeIdx = headers.findIndex(h => h.includes('loại') || h.includes('từ loại') || h.includes('type'));
  
  // - hanvietIdx: matches 'hán việt', 'han viet', 'âm hán việt', 'ghi chú'
  let hanvietIdx = headers.findIndex(h => h.includes('hán việt') || h.includes('han viet') || h === 'hv' || h.includes('ghi chú'));
  
  // - viIdx: matches 'tiếng việt', 'nghĩa', 'vietnamese', 'việt', but NOT if it contains 'hán', 'anh', or 'khác'
  let viIdx = headers.findIndex(h => (h.includes('việt') || h.includes('vietnamese') || h.includes('nghĩa')) && !h.includes('hán') && !h.includes('anh') && !h.includes('khác'));
  
  // - enIdx: matches 'tiếng anh', 'english', 'anh', 'khác', but NOT if it contains 'việt'
  let enIdx = headers.findIndex(h => (h.includes('anh') || h.includes('english') || h.includes('khác')) && !h.includes('việt'));

  // Fallbacks if headers are not detected or sheet has no clear header row
  if (hanziIdx === -1) hanziIdx = 1;
  if (pinyinIdx === -1) pinyinIdx = 2;
  if (typeIdx === -1) typeIdx = 3;
  if (hanvietIdx === -1) hanvietIdx = 4;
  if (viIdx === -1) viIdx = 5;
  if (enIdx === -1) enIdx = 6;

  const wordList = [];

  // Parse starting from row 1 (skipping header)
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    
    // Skip empty rows or rows without a Chinese character
    const hanziValue = row[hanziIdx];
    if (!hanziValue) continue;

    const rawType = row[typeIdx] || '';
    const cleanType = rawType.replace(/[()（）]/g, '').trim();
    const typeMap = {
      '代': '代 - Đại từ (Pronoun)',
      '名': '名 - Danh từ (Noun)',
      '副': '副 - Phó từ (Adverb)',
      '助': '助 - Trợ từ (Particle)',
      '动': '动 - Động từ (Verb)',
      '形': '形 - Tính từ (Adjective)',
      '数': '数 - Số từ (Numeral)',
      '量': '量 - Lượng từ (Measure)',
      '介': '介 - Giới từ (Preposition)',
      '连': '连 - Liên từ (Conjunction)',
      '叹': '叹 - Thán từ (Interjection)',
      '拟': '拟 - Từ tượng thanh (Onomatopoeia)'
    };
    const formattedType = typeMap[cleanType] || rawType;

    wordList.push({
      id: `word_${Date.now()}_${i}_${Math.random().toString(36).substr(2, 5)}`,
      hanzi: hanziValue,
      pinyin: row[pinyinIdx] || '',
      type: formattedType,
      hanviet: row[hanvietIdx] || '',
      vietnamese: row[viIdx] || '',
      english: row[enIdx] || ''
    });
  }

  return wordList;
}

/**
 * Fetch and parse Google Sheet from a share URL
 * @param {string} shareUrl - Google Sheet share link
 * @returns {Promise<Array<object>>} - List of vocabulary items
 */
export async function fetchGoogleSheet(shareUrl) {
  const csvUrl = getCSVUrl(shareUrl);
  if (!csvUrl) {
    throw new Error('Link Google Sheet không đúng định dạng. Hãy kiểm tra lại.');
  }

  try {
    const response = await fetch(csvUrl);
    if (!response.ok) {
      throw new Error('Không thể kết nối đến Google Sheet. Hãy chắc chắn sheet của bạn đã được bật chế độ công khai ("Bất kỳ ai có liên kết đều có thể xem").');
    }
    const csvText = await response.text();
    const words = mapCSVData(csvText);
    
    if (words.length === 0) {
      throw new Error('Không tìm thấy từ vựng nào. Hãy kiểm tra lại nội dung Google Sheet.');
    }
    
    return words;
  } catch (error) {
    throw new Error(error.message || 'Lỗi khi đồng bộ dữ liệu từ Google Sheets.');
  }
}

/**
 * Map CSV rows to a list of two-column cards (content1, content2)
 * @param {string} csvText - Raw CSV content
 * @returns {Array<{content1: string, content2: string}>} - Mapped cards list
 */
export function mapCSVDareData(csvText) {
  const rows = parseCSV(csvText);
  if (rows.length < 1) return [];

  // Try to find columns for Content 1 (Truth / Question) and Content 2 (Dare / Action)
  let col1Idx = -1;
  let col2Idx = -1;

  if (rows.length > 0) {
    const headers = rows[0].map(h => h.toLowerCase().trim());
    
    // 1. Match specific header names if present
    col1Idx = headers.findIndex(h => 
      h.includes('nội dung 1') || h.includes('thật') || h.includes('truth') || 
      h.includes('câu hỏi') || h.includes('option 1') || h.includes('nội dung một')
    );
    col2Idx = headers.findIndex(h => 
      h.includes('nội dung 2') || h.includes('thách') || h.includes('dare') || 
      h.includes('hành động') || h.includes('option 2') || h.includes('nội dung hai')
    );

    // 2. Fallbacks if specific headers aren't found:
    // Skip columns like 'stt', 'id', 'stt', 'index' and pick the first two content columns
    if (col1Idx === -1) {
      col1Idx = headers.findIndex(h => h && !h.includes('stt') && !h.includes('id') && !h.includes('index'));
    }
    if (col2Idx === -1 && col1Idx !== -1) {
      col2Idx = headers.findIndex((h, idx) => idx > col1Idx && h && !h.includes('stt') && !h.includes('id') && !h.includes('index'));
    }
  }

  // 3. Absolute fallbacks
  if (col1Idx === -1) col1Idx = 0;
  if (col2Idx === -1) col2Idx = col1Idx + 1;

  // Skip header row if it contains headers
  const firstRowHasHeader = rows[0].some(h => {
    const lh = h.toLowerCase();
    return lh.includes('nội dung') || lh.includes('thách') || lh.includes('thật') || 
           lh.includes('stt') || lh.includes('truth') || lh.includes('dare') || lh.includes('stt');
  });

  const startRow = firstRowHasHeader ? 1 : 0;
  const cards = [];

  for (let i = startRow; i < rows.length; i++) {
    const row = rows[i];
    // Make sure index doesn't exceed row length
    const val1 = (col1Idx < row.length) ? row[col1Idx].trim() : '';
    const val2 = (col2Idx < row.length) ? row[col2Idx].trim() : '';
    
    if (val1 || val2) {
      cards.push({
        content1: val1,
        content2: val2
      });
    }
  }

  return cards;
}

/**
 * Fetch a custom Dare/Challenge deck from Google Sheet URL
 * @param {string} shareUrl - Public share link
 * @returns {Promise<Array<{content1: string, content2: string}>>} - List of challenges
 */
export async function fetchGoogleSheetDareDeck(shareUrl) {
  const csvUrl = getCSVUrl(shareUrl);
  if (!csvUrl) {
    throw new Error('Link Google Sheet không đúng định dạng. Hãy kiểm tra lại.');
  }

  try {
    const response = await fetch(csvUrl);
    if (!response.ok) {
      throw new Error('Không thể kết nối đến Google Sheet. Hãy chắc chắn sheet của bạn đã được bật chế độ công khai.');
    }
    const csvText = await response.text();
    const cards = mapCSVDareData(csvText);
    
    if (cards.length === 0) {
      throw new Error('Không tìm thấy nội dung thử thách nào trong Google Sheet.');
    }
    
    return cards;
  } catch (error) {
    throw new Error(error.message || 'Lỗi khi tải bộ bài từ Google Sheets.');
  }
}

