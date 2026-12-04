/**
 * Phần "đóng gói" của plugin: manifest, frontmatter từng skill, lệnh chèn, agent soát, hook,
 * bản portable, liên kết trong tài liệu.
 *
 * Luật nằm ở tests/lib/skill-suite.mjs (giống hệt nhau ở cả ba repo của bộ). File này chỉ khai
 * những thứ RIÊNG của repo - trước đây ba repo có ba bản chép tay khác nhau đúng hai dòng, tức là
 * đúng cái lỗi mà chính skill này tồn tại để cấm.
 */
import { fileURLToPath } from 'node:url'
import { registerSkillMetaTests } from './lib/skill-suite.mjs'

registerSkillMetaTests({
  root: fileURLToPath(new URL('..', import.meta.url)),
  // Bump SUITE_VERSION trong skill-suite.mjs rồi khai lại sha ở đây - xem AGENTS.md.
  suiteVersion: '15',
  suiteSha: '005cf40f5d1ac61b',
  sharedSha: {
    'tests/lib/skill-suite.mjs': '005cf40f5d1ac61b',
    'tests/lib/feature-usage.mjs': '688af047aafbed8e',
    'tests/trio-hint.test.mjs': 'c3ec49dd8ef581e6',
    'docs/interop.md': 'd1525bfb5e86528d',
    'docs/roadmap.md': 'cdb4a81eca024b4b',
    'scripts/trio-hint.mjs': '73c68845d0293c84',
    'scripts/read-doc.mjs': '6b3e4513be9683f9',
    'docs/decisions/0001-dong-bo-file-dung-chung.md': 'b73ab123631b6605',
  },
  pluginName: 'ai-rules-setup',
  marketplace: 'agent-rules-marketplace',
  skills: ['audit', 'init', 'memory'],
  writesFiles: ['init', 'memory'],
  agents: ['rules-arbiter'],
  readOnlyAgents: ['rules-arbiter'],
  sharedVocabulary: [['skills/audit/SKILL.md', ['cấu trúc', 'nội dung']], ['references/arbitration.md', ['code đang chạy', 'sổ quyết định', 'ghi nhớ', 'Hỏi người']]],
  hookFixtures: [
    { name: 'không có file nguồn - hook phải IM', files: { 'README.md': '# trống\n' }, mustBeQuiet: true },
    {
      name: 'có AGENTS.md và một CLAUDE.md chép tay - hook phải NÓI',
      files: {
        'AGENTS.md': '# Luật\n\n- một\n',
        'CLAUDE.md': Array.from({ length: 30 }, (_, i) => 'dòng luật chép tay ' + i).join('\n'),
      },
      mustSpeak: true,
    },
    {
      name: '.rules-allow.json HỎNG cú pháp - hook phải im lặng bỏ qua, KHÔNG thoát 2',
      files: {
        'AGENTS.md': '# Luật\n',
        'CLAUDE.md': Array.from({ length: 30 }, (_, i) => 'dòng ' + i).join('\n'),
        '.rules-allow.json': '{ "CLAUDE.md": "x", }',
      },
    },
    {
      name: '.rules-allow.json là MẢNG',
      files: {
        'AGENTS.md': '# Luật\n',
        'CLAUDE.md': 'x\n',
        '.rules-allow.json': '[ "CLAUDE.md" ]',
      },
    },
    {
      name: 'ngoại lệ hợp lệ có ngày - hook phải IM',
      files: {
        'AGENTS.md': '# Luật\n',
        'CLAUDE.md': Array.from({ length: 30 }, (_, i) => 'dòng ' + i).join('\n'),
        '.rules-allow.json': '{ "CLAUDE.md": "ban dong bang cho nhanh cu - 2026-03-18" }',
      },
      mustBeQuiet: true,
    },
  ],
  scripts: ['read-doc.mjs', 'check-single-source.mjs', 'check-memory-links.mjs'],
  // trio-hint.mjs in RỖNG với --exit-zero (đó là cách nó im khi người dùng tắt gợi ý),
  // nên phép kiểm "mọi script in gì đó" không áp được. Nó có bài kiểm riêng:
  // tests/trio-hint.test.mjs.
  scriptsNotChecked: {
    'trio-hint.mjs':
      'in RỖNG với --exit-zero (đó là cách nó im khi người dùng tắt gợi ý) nên phép kiểm ' +
      '"mọi script in gì đó" không áp được; có bài kiểm riêng tests/trio-hint.test.mjs - 2026-12-03',
  },
})
