import { useEffect, useRef, useCallback, useState } from 'react';
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered,
  AlignLeft, AlignCenter, AlignRight, AlignJustify, Link,
  Heading1, Heading2, Minus, Quote, Code, Subscript, Superscript,
  Highlighter, Eraser, Smile, Type, Undo, Redo, X
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

interface ToolbarButton {
  icon: React.ReactNode;
  command: string;
  value?: string;
  title: string;
}

const EMOJI_CATEGORIES: { name: string; emojis: string[] }[] = [
  {
    name: 'Smilies',
    emojis: ['😀','😄','😁','😆','😅','😂','🤣','😊','😇','🙂','🙃','😉','😌','😍','🥰','😘','😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🥳','😏','😒','😞','😔','😟','😕','🙁','😣','😖','😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯','😳','🥵','🥶','😱','😨','😰','😥','😓','🤗','🤔','🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯','😦','😧','😮','😲','🥱','😴','🤤','😪','😵','🤐','🥴','🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠'],
  },
  {
    name: 'Gestures',
    emojis: ['👍','👎','👌','🤌','🤏','✌️','🤞','🤟','🤘','🤙','👈','👉','👆','👇','☝️','✋','🤚','🖐️','🖖','👋','🤝','👏','🙌','👐','🤲','🙏','✍️','💪','🦾','🦿','🦵','🦶','👂','🦻','👁️','👁️‍🗨️','🧠','🦷','🦴','👀','👁️','👅','👄','💋'],
  },
  {
    name: 'Objects',
    emojis: ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❣️','💕','💞','💓','💗','💖','💘','💝','💟','🔥','✨','⭐','🌟','💫','💥','💢','💦','💨','🕳️','💣','💬','👁️‍🗨️','🗨️','🗯️','💭','💤','✅','❌','❓','❗','⚠️','🔔','🎵','🎶','💯','🔱','⚜️','🔱','♻️','➕','➖','➗','✖️','♾️'],
  },
  {
    name: 'Nature',
    emojis: ['🌸','🌺','🌻','🌹','🌷','🌼','🍀','🌿','🌱','🌳','🌲','🌴','🌵','🌾','🍃','🍂','🍁','🌍','🌎','🌏','🌕','🌙','🌑','🌒','🌓','🌔','🌖','🌗','🌘','🌚','🌝','🌞','⭐','🌟','✨','⚡','☁️','⛅','🌤️','🌧️','⛈️','🌩️','🌨️','❄️','☃️','⛄','🌬️','💨','🌪️','🌈','☀️'],
  },
  {
    name: 'Food',
    emojis: ['🍎','🍊','🍋','🍌','🍉','🍇','🍓','🫐','🍈','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑','🥦','🥬','🥒','🌶️','🌽','🥕','🧄','🧅','🥔','🍠','🥐','🥯','🍞','🥖','🧀','🥚','🍳','🧇','🥞','🧆','🥓','🥩','🍗','🍖','🌭','🍔','🍟','🍕','🥪','🌮','🌯','🥙','☕','🍵','🥤','🧋','🍺','🍷','🍸','🍹','🍾'],
  },
  {
    name: 'Sports',
    emojis: ['⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱','🪀','🏓','🏸','🏒','🏑','🥍','🏏','🥅','⛳','🏹','🎣','🥊','🥋','🎽','🛹','🛷','⛸️','🥌','🎿','⛷️','🏂','🪂','🏆','🥇','🥈','🥉','🏅','🎖️','🏵️','🎗️'],
  },
];

export function RichTextEditor({ value, onChange, placeholder = 'Write content here...' }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isInternalUpdate = useRef(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [emojiCategory, setEmojiCategory] = useState(0);
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && !isInternalUpdate.current) {
      if (editorRef.current.innerHTML !== (value || '')) {
        editorRef.current.innerHTML = value || '';
      }
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement;
        if (!target.closest('[data-emoji-trigger]')) {
          setShowEmoji(false);
        }
      }
    };
    if (showEmoji) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showEmoji]);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      isInternalUpdate.current = true;
      onChange(editorRef.current.innerHTML);
      setTimeout(() => { isInternalUpdate.current = false; }, 0);
    }
  }, [onChange]);

  const exec = (command: string, val?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, val);
    handleInput();
  };

  const insertHeading = (tag: string) => {
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, tag);
    handleInput();
  };

  const insertLink = () => {
    const url = window.prompt('Enter URL:');
    if (url) exec('createLink', url);
  };

  const insertHR = () => {
    editorRef.current?.focus();
    document.execCommand('insertHTML', false, '<hr/>');
    handleInput();
  };

  const insertBlockquote = () => {
    editorRef.current?.focus();
    document.execCommand('formatBlock', false, 'blockquote');
    handleInput();
  };

  const insertCodeBlock = () => {
    editorRef.current?.focus();
    const selection = window.getSelection();
    const selectedText = selection?.toString() || '';
    const html = `<pre><code>${selectedText || 'Write code here'}</code></pre>`;
    document.execCommand('insertHTML', false, html);
    handleInput();
  };

  const insertEmoji = (emoji: string) => {
    editorRef.current?.focus();
    document.execCommand('insertText', false, emoji);
    handleInput();
  };

  const clearFormatting = () => {
    editorRef.current?.focus();
    document.execCommand('removeFormat', false);
    document.execCommand('formatBlock', false, 'p');
    handleInput();
  };

  const buttons: (ToolbarButton | 'separator')[] = [
    { icon: <Undo className="w-4 h-4" />, command: 'undo', title: 'Undo' },
    { icon: <Redo className="w-4 h-4" />, command: 'redo', title: 'Redo' },
    'separator',
    { icon: <Bold className="w-4 h-4" />, command: 'bold', title: 'Bold' },
    { icon: <Italic className="w-4 h-4" />, command: 'italic', title: 'Italic' },
    { icon: <Underline className="w-4 h-4" />, command: 'underline', title: 'Underline' },
    { icon: <Strikethrough className="w-4 h-4" />, command: 'strikeThrough', title: 'Strikethrough' },
    { icon: <Superscript className="w-4 h-4" />, command: 'superscript', title: 'Superscript' },
    { icon: <Subscript className="w-4 h-4" />, command: 'subscript', title: 'Subscript' },
    'separator',
    { icon: <Heading1 className="w-4 h-4" />, command: 'h2', title: 'Heading 1' },
    { icon: <Heading2 className="w-4 h-4" />, command: 'h3', title: 'Heading 2' },
    { icon: <Type className="w-4 h-4" />, command: 'p', title: 'Normal Text' },
    'separator',
    { icon: <List className="w-4 h-4" />, command: 'insertUnorderedList', title: 'Bullet List' },
    { icon: <ListOrdered className="w-4 h-4" />, command: 'insertOrderedList', title: 'Numbered List' },
    'separator',
    { icon: <AlignLeft className="w-4 h-4" />, command: 'justifyLeft', title: 'Align Left' },
    { icon: <AlignCenter className="w-4 h-4" />, command: 'justifyCenter', title: 'Align Center' },
    { icon: <AlignRight className="w-4 h-4" />, command: 'justifyRight', title: 'Align Right' },
    { icon: <AlignJustify className="w-4 h-4" />, command: 'justifyFull', title: 'Align Justify' },
    'separator',
    { icon: <Link className="w-4 h-4" />, command: 'link', title: 'Insert Link' },
    { icon: <Minus className="w-4 h-4" />, command: 'hr', title: 'Horizontal Rule' },
    { icon: <Quote className="w-4 h-4" />, command: 'blockquote', title: 'Blockquote' },
    { icon: <Code className="w-4 h-4" />, command: 'code', title: 'Code Block' },
    { icon: <Eraser className="w-4 h-4" />, command: 'clear', title: 'Clear Formatting' },
  ];

  const handleButtonClick = (btn: ToolbarButton) => {
    if (btn.command === 'h2' || btn.command === 'h3') {
      insertHeading(btn.command);
    } else if (btn.command === 'p') {
      insertHeading('p');
    } else if (btn.command === 'link') {
      insertLink();
    } else if (btn.command === 'hr') {
      insertHR();
    } else if (btn.command === 'blockquote') {
      insertBlockquote();
    } else if (btn.command === 'code') {
      insertCodeBlock();
    } else if (btn.command === 'clear') {
      clearFormatting();
    } else {
      exec(btn.command, btn.value);
    }
  };

  return (
    <div className="rounded-xl overflow-hidden bg-white/60 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 focus-within:ring-2 focus-within:ring-brand-red focus-within:border-transparent transition-all">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10">
        {buttons.map((btn, i) => {
          if (btn === 'separator') {
            return <div key={i} className="w-px h-6 bg-gray-300 dark:bg-white/10 mx-1" />;
          }
          return (
            <button
              key={i}
              type="button"
              title={btn.title}
              onMouseDown={(e) => {
                e.preventDefault();
                handleButtonClick(btn);
              }}
              className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              {btn.icon}
            </button>
          );
        })}

        {/* Highlight color */}
        <div className="w-px h-6 bg-gray-300 dark:bg-white/10 mx-1" />
        <label className="flex items-center gap-1 cursor-pointer" title="Highlight">
          <div className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 transition-colors">
            <Highlighter className="w-4 h-4" />
          </div>
          <input
            type="color"
            className="w-6 h-6 border-0 rounded cursor-pointer bg-transparent"
            onChange={(e) => exec('hiliteColor', e.target.value)}
            defaultValue="#fff176"
          />
        </label>

        {/* Font size */}
        <div className="w-px h-6 bg-gray-300 dark:bg-white/10 mx-1" />
        <select
          className="text-xs border border-gray-300 dark:border-white/10 rounded px-1 py-1 bg-white dark:bg-white/5 dark:text-gray-300 focus:outline-none"
          onChange={(e) => exec('fontSize', e.target.value)}
          defaultValue=""
        >
          <option value="" disabled>Size</option>
          <option value="2">Small</option>
          <option value="3">Normal</option>
          <option value="4">Large</option>
          <option value="5">Large+</option>
          <option value="6">Large++</option>
          <option value="7">Extra Large</option>
        </select>

        {/* Font color */}
        <label className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400 cursor-pointer" title="Text Color">
          <span className="text-xs">Color</span>
          <input
            type="color"
            className="w-5 h-5 border-0 rounded cursor-pointer"
            onChange={(e) => exec('foreColor', e.target.value)}
          />
        </label>

        {/* Emoji */}
        <div className="w-px h-6 bg-gray-300 dark:bg-white/10 mx-1" />
        <div className="relative" ref={emojiPickerRef}>
          <button
            type="button"
            data-emoji-trigger
            title="Emoji"
            onMouseDown={(e) => {
              e.preventDefault();
              setShowEmoji(!showEmoji);
            }}
            className={`p-1.5 rounded transition-colors ${showEmoji ? 'bg-gray-200 dark:bg-white/20 text-gray-900 dark:text-white' : 'hover:bg-gray-200 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300'}`}
          >
            <Smile className="w-4 h-4" />
          </button>

          {showEmoji && (
            <div className="absolute top-full mt-2 right-0 z-50 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-200 dark:border-white/10 w-80 animate-fade-in">
              {/* Header */}
              <div className="flex items-center justify-between px-3 py-2 border-b border-gray-100 dark:border-white/10">
                <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Select Emoji</span>
                <button
                  type="button"
                  onMouseDown={(e) => { e.preventDefault(); setShowEmoji(false); }}
                  className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Category tabs */}
              <div className="flex border-b border-gray-100 dark:border-white/10 overflow-x-auto no-scrollbar">
                {EMOJI_CATEGORIES.map((cat, i) => (
                  <button
                    key={cat.name}
                    type="button"
                    onMouseDown={(e) => { e.preventDefault(); setEmojiCategory(i); }}
                    className={`px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors ${
                      emojiCategory === i
                        ? 'text-brand-red border-b-2 border-brand-red'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Emoji grid */}
              <div className="p-3 max-h-64 overflow-y-auto">
                <div className="grid grid-cols-8 gap-1">
                  {EMOJI_CATEGORIES[emojiCategory].emojis.map((emoji, i) => (
                    <button
                      key={i}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        insertEmoji(emoji);
                      }}
                      className="w-8 h-8 flex items-center justify-center text-xl rounded hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Editable area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={handleInput}
        onBlur={handleInput}
        onKeyUp={handleInput}
        onPaste={handleInput}
        className="min-h-[400px] p-4 text-gray-900 dark:text-gray-200 focus:outline-none leading-relaxed rich-content bg-transparent"
        style={{ fontFamily: "'Noto Sans Devanagari', sans-serif", fontSize: '15px' }}
        data-placeholder={placeholder}
      />
    </div>
  );
}
