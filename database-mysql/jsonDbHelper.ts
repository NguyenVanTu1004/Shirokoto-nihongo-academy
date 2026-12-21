import fs from 'fs';
import path from 'path';

const DB_FILE_PATH = path.join(process.cwd(), 'database-mysql', 'local_database.json');

interface LocalDb {
  users: any[];
  vocabulary: any[];
  kanji: any[];
  grammar: any[];
  srs_reviews: any[];
  study_materials: any[];
}

// Prepopulate database directories and default structures if required
function getInitialDb(): LocalDb {
  return {
    users: [],
    vocabulary: [],
    kanji: [],
    grammar: [],
    srs_reviews: [],
    study_materials: []
  };
}

export function readLocalDb(): LocalDb {
  try {
    if (!fs.existsSync(DB_FILE_PATH)) {
      const initial = getInitialDb();
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(initial, null, 2), 'utf-8');
      return initial;
    }
    const data = fs.readFileSync(DB_FILE_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error("Lỗi khi đọc file CSDL JSON:", err);
    return getInitialDb();
  }
}

export function writeLocalDb(db: LocalDb): void {
  try {
    // Ensure parent folder exists
    const dir = path.dirname(DB_FILE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error("Lỗi khi ghi file CSDL JSON:", err);
  }
}

/**
 * Executes a simulated read/write SQL query against the filesystem JSON database
 */
export function executeSimulatedQuery(sql: string, params: any[] = []): any {
  const db = readLocalDb();
  const cleanedSql = sql.replace(/\s+/g, ' ').trim().toLowerCase();

  // 1. SELECT COUNT queries
  if (cleanedSql.startsWith('select count(*)')) {
    let tableName = '';
    if (cleanedSql.includes('from users')) tableName = 'users';
    else if (cleanedSql.includes('from vocabulary')) tableName = 'vocabulary';
    else if (cleanedSql.includes('from kanji')) tableName = 'kanji';
    else if (cleanedSql.includes('from grammar')) tableName = 'grammar';
    else if (cleanedSql.includes('from srs_reviews')) tableName = 'srs_reviews';
    else if (cleanedSql.includes('from study_materials')) tableName = 'study_materials';

    if (tableName && db[tableName as keyof LocalDb]) {
      const countValue = db[tableName as keyof LocalDb].length;
      return [[{ count: countValue }]];
    }
    return [[{ count: 0 }]];
  }

  // 2. SELECT * FROM queries
  if (cleanedSql.startsWith('select * from')) {
    let tableName = '';
    if (cleanedSql.includes('from users')) tableName = 'users';
    else if (cleanedSql.includes('from vocabulary')) tableName = 'vocabulary';
    else if (cleanedSql.includes('from kanji')) tableName = 'kanji';
    else if (cleanedSql.includes('from grammar')) tableName = 'grammar';
    else if (cleanedSql.includes('from srs_reviews')) tableName = 'srs_reviews';
    else if (cleanedSql.includes('from study_materials')) tableName = 'study_materials';

    if (tableName && db[tableName as keyof LocalDb]) {
      let rows = db[tableName as keyof LocalDb];
      
      // Special filter: SELECT * FROM srs_reviews WHERE user_id = ? AND next_review_date <= NOW()
      if (tableName === 'srs_reviews' && cleanedSql.includes('user_id =') || params.length > 0) {
        const userId = params[0];
        if (userId) {
          const now = new Date();
          rows = rows.filter(r => r.user_id === userId && new Date(r.next_review_date) <= now);
        }
      }

      return [rows];
    }
    return [[]];
  }

  // 3. INSERT queries
  if (cleanedSql.startsWith('insert into')) {
    let tableName = '';
    if (cleanedSql.includes('into users')) tableName = 'users';
    else if (cleanedSql.includes('into vocabulary')) tableName = 'vocabulary';
    else if (cleanedSql.includes('into kanji')) tableName = 'kanji';
    else if (cleanedSql.includes('into grammar')) tableName = 'grammar';
    else if (cleanedSql.includes('into srs_reviews')) tableName = 'srs_reviews';
    else if (cleanedSql.includes('into study_materials')) tableName = 'study_materials';

    if (tableName && db[tableName as keyof LocalDb]) {
      const currentList: any[] = db[tableName as keyof LocalDb];

      if (tableName === 'users') {
        const [id, email, password_hash, display_name, avatar_url, xp, level, streak] = params;
        const index = currentList.findIndex(x => x.id === id);
        const newUser = {
          id,
          email,
          password_hash,
          display_name,
          avatar_url,
          xp: xp ?? 0,
          level: level ?? 1,
          streak: streak ?? 0,
          created_at: index !== -1 ? (currentList[index].created_at || new Date().toISOString()) : new Date().toISOString()
        };
        if (index !== -1) {
          currentList[index] = newUser;
        } else {
          currentList.push(newUser);
        }
      } 
      else if (tableName === 'vocabulary') {
        const [id, word, hiragana, meaning_vi, meaning_en, jlpt_level, example_sentence, example_sentence_vi, tagsStr, synonymsStr, antonymsStr] = params;
        const index = currentList.findIndex(x => x.id === id);
        
        let tags = [];
        try { tags = typeof tagsStr === 'string' ? JSON.parse(tagsStr) : (Array.isArray(tagsStr) ? tagsStr : []); } catch(e){}
        let synonyms = [];
        try { synonyms = typeof synonymsStr === 'string' ? JSON.parse(synonymsStr) : (Array.isArray(synonymsStr) ? synonymsStr : []); } catch(e){}
        let antonyms = [];
        try { antonyms = typeof antonymsStr === 'string' ? JSON.parse(antonymsStr) : (Array.isArray(antonymsStr) ? antonymsStr : []); } catch(e){}

        const newVocab = {
          id,
          word,
          hiragana,
          meaning_vi,
          meaning_en,
          jlpt_level,
          example_sentence,
          example_sentence_vi,
          tags,
          synonyms,
          antonyms,
          created_at: index !== -1 ? (currentList[index].created_at || new Date().toISOString()) : new Date().toISOString()
        };
        if (index !== -1) {
          currentList[index] = newVocab;
        } else {
          currentList.push(newVocab);
        }
      }
      else if (tableName === 'kanji') {
        const [id, kanji, onyomiStr, kunyomiStr, meaning_vi, meaning_en, stroke_count, jlpt_level, radicals] = params;
        const index = currentList.findIndex(x => x.id === id);

        let onyomi = [];
        try { onyomi = typeof onyomiStr === 'string' ? JSON.parse(onyomiStr) : (Array.isArray(onyomiStr) ? onyomiStr : []); } catch(e){}
        let kunyomi = [];
        try { kunyomi = typeof kunyomiStr === 'string' ? JSON.parse(kunyomiStr) : (Array.isArray(kunyomiStr) ? kunyomiStr : []); } catch(e){}

        const newKanji = {
          id,
          kanji,
          onyomi,
          kunyomi,
          meaning_vi,
          meaning_en,
          stroke_count,
          jlpt_level,
          radicals,
          created_at: index !== -1 ? (currentList[index].created_at || new Date().toISOString()) : new Date().toISOString()
        };
        if (index !== -1) {
          currentList[index] = newKanji;
        } else {
          currentList.push(newKanji);
        }
      }
      else if (tableName === 'grammar') {
        const [id, grammar_pattern, usageStr, explanation, jlpt_level, examplesStr] = params;
        const index = currentList.findIndex(x => x.id === id);

        let examples = [];
        try { examples = typeof examplesStr === 'string' ? JSON.parse(examplesStr) : (Array.isArray(examplesStr) ? examplesStr : []); } catch(e){}

        const newGrammar = {
          id,
          grammar_pattern,
          usage: usageStr,
          explanation,
          jlpt_level,
          examples,
          created_at: index !== -1 ? (currentList[index].created_at || new Date().toISOString()) : new Date().toISOString()
        };
        if (index !== -1) {
          currentList[index] = newGrammar;
        } else {
          currentList.push(newGrammar);
        }
      }
      else if (tableName === 'srs_reviews') {
        const [id, user_id, item_type, item_id, interval, repetition, efactor, next_review_date] = params;
        const index = currentList.findIndex(x => x.id === id);
        const newSrs = {
          id,
          user_id,
          item_type,
          item_id,
          interval: interval ?? 1,
          repetition: repetition ?? 0,
          efactor: efactor ?? 2.50,
          next_review_date: next_review_date ? new Date(next_review_date).toISOString() : new Date().toISOString(),
          created_at: index !== -1 ? (currentList[index].created_at || new Date().toISOString()) : new Date().toISOString()
        };
        if (index !== -1) {
          currentList[index] = newSrs;
        } else {
          currentList.push(newSrs);
        }
      }
      else if (tableName === 'study_materials') {
        const [id, user_id, filename, file_type, extracted_text] = params;
        const index = currentList.findIndex(x => x.id === id);
        const newMaterial = {
          id,
          user_id,
          filename,
          file_type,
          extracted_text,
          created_at: index !== -1 ? (currentList[index].created_at || new Date().toISOString()) : new Date().toISOString()
        };
        if (index !== -1) {
          currentList[index] = newMaterial;
        } else {
          currentList.push(newMaterial);
        }
      }

      writeLocalDb(db);
      return [{ affectedRows: 1, insertId: 1 }];
    }
  }

  return [[]];
}
