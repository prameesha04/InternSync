import { useEffect, useMemo, useRef, useState } from "react";
import { BubbleMenu, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import CodeBlock from "@tiptap/extension-code-block";
import {
  FiBold,
  FiItalic,
  FiList,
  FiType,
  FiLink,
  FiCode,
  FiImage,
  FiSearch
} from "react-icons/fi";
import { FaListOl } from "react-icons/fa";

const ToolbarButton = ({ active, onClick, children, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-lg px-3 py-2 text-sm transition ${
      active ? "bg-white/20 text-white" : "text-white/70 hover:text-white hover:bg-white/10"
    }`}
    aria-label={label}
  >
    {children}
  </button>
);

const BubbleButton = ({ active, onClick, children, label }) => (
  <button
    type="button"
    onClick={onClick}
    className={`rounded-md px-2 py-1 text-sm transition ${
      active ? "bg-white/20 text-white" : "text-white/70 hover:text-white"
    }`}
    aria-label={label}
  >
    {children}
  </button>
);

const RichTextEditor = ({ value, onChange }) => {
  const fileInputRef = useRef(null);
  const slashFromRef = useRef(null);
  const menuRef = useRef(null);
  const [isUploading, setIsUploading] = useState(false);
  const [menuState, setMenuState] = useState({ open: false, x: 0, y: 0, index: 0 });
  const [slashQuery, setSlashQuery] = useState("");

  const menuItems = useMemo(
    () => [
      {
        label: "Heading",
        icon: <FiType />,
        action: (editor) => editor.chain().focus().toggleHeading({ level: 2 }).run()
      },
      {
        label: "Bullet List",
        icon: <FiList />,
        action: (editor) => editor.chain().focus().toggleBulletList().run()
      },
      {
        label: "Numbered List",
        icon: <FaListOl />,
        action: (editor) => editor.chain().focus().toggleOrderedList().run()
      },
      {
        label: "Code Block",
        icon: <FiCode />,
        action: (editor) => editor.chain().focus().toggleCodeBlock().run()
      },
      {
        label: "Image",
        icon: <FiImage />,
        action: () => {
          fileInputRef.current?.click();
        }
      },
      {
        label: "Link",
        icon: <FiLink />,
        action: (editor) => {
          const previousUrl = editor.getAttributes("link").href || "";
          const url = window.prompt("Enter URL", previousUrl);
          if (url === null) return;
          if (url === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
          }
          editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
        }
      }
    ],
    []
  );

  const filteredItems = useMemo(() => {
    const query = slashQuery.trim().toLowerCase();
    if (!query) return menuItems;
    return menuItems.filter((item) => item.label.toLowerCase().includes(query));
  }, [menuItems, slashQuery]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Link.configure({
        openOnClick: true,
        autolink: true,
        HTMLAttributes: {
          target: "_blank",
          rel: "noopener noreferrer"
        }
      }),
      Image,
      CodeBlock
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class:
          "prose prose-invert max-w-none min-h-[220px] focus:outline-none text-white/90"
      },
      handleDrop: (view, event) => {
        const file = event.dataTransfer?.files?.[0];
        if (!file || !file.type.startsWith("image/")) return false;
        event.preventDefault();
        setIsUploading(true);
        const reader = new FileReader();
        reader.onload = () => {
          const src = reader.result;
          if (src) {
            editor.chain().focus().setImage({ src }).run();
          }
          setIsUploading(false);
        };
        reader.readAsDataURL(file);
        return true;
      },
      handleKeyDown: (view, event) => {
        if (menuState.open) {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setMenuState((prev) => ({
              ...prev,
              index: (prev.index + 1) % Math.max(filteredItems.length, 1)
            }));
            return true;
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            setMenuState((prev) => ({
              ...prev,
              index:
                (prev.index - 1 + Math.max(filteredItems.length, 1)) %
                Math.max(filteredItems.length, 1)
            }));
            return true;
          }
          if (event.key === "Enter") {
            event.preventDefault();
            const item = filteredItems[menuState.index];
            if (item) {
              if (slashFromRef.current !== null) {
                editor.chain().focus().deleteRange({
                  from: slashFromRef.current,
                  to: slashFromRef.current + 1
                }).run();
              }
              item.action(editor);
            }
            setMenuState((prev) => ({ ...prev, open: false }));
            setSlashQuery("");
            return true;
          }
          if (event.key === "Escape") {
            setMenuState((prev) => ({ ...prev, open: false }));
            setSlashQuery("");
            return true;
          }
        }

        if (event.key === "/") {
          slashFromRef.current = editor.state.selection.from;
          requestAnimationFrame(() => {
            const { from } = editor.state.selection;
            const coords = view.coordsAtPos(from);
            setMenuState({
              open: true,
              x: coords.left,
              y: coords.bottom + 8,
              index: 0
            });
            setSlashQuery("");
          });
        }

        return false;
      }
    },
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    }
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", false);
    }
  }, [value, editor]);

  useEffect(() => {
    if (!menuState.open) return;
    const handleClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuState((prev) => ({ ...prev, open: false }));
        setSlashQuery("");
      }
    };
    window.addEventListener("click", handleClick);
    return () => window.removeEventListener("click", handleClick);
  }, [menuState.open]);

  const setLink = () => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href || "";
    const url = window.prompt("Enter URL", previousUrl);
    if (url === null) return;
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  const addImageByUrl = () => {
    if (!editor) return;
    const url = window.prompt("Paste image URL");
    if (!url) return;
    editor.chain().focus().setImage({ src: url }).run();
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result;
      if (src && editor) {
        editor.chain().focus().setImage({ src }).run();
      }
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  if (!editor) return null;

  return (
    <div className="glass relative rounded-2xl border border-white/10">
      <div className="editor-toolbar flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2">
        <ToolbarButton
          label="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <FiBold />
        </ToolbarButton>
        <ToolbarButton
          label="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <FiItalic />
        </ToolbarButton>
        <ToolbarButton
          label="Heading"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <FiType />
        </ToolbarButton>
        <ToolbarButton
          label="Bullet list"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <FiList />
        </ToolbarButton>
        <ToolbarButton
          label="Ordered list"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <FaListOl />
        </ToolbarButton>
        <ToolbarButton
          label="Link"
          active={editor.isActive("link")}
          onClick={setLink}
        >
          <FiLink />
        </ToolbarButton>
        <ToolbarButton
          label="Code block"
          active={editor.isActive("codeBlock")}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          <FiCode />
        </ToolbarButton>
        <ToolbarButton label="Image URL" active={false} onClick={addImageByUrl}>
          <FiImage />
        </ToolbarButton>
        <ToolbarButton
          label="Upload image"
          active={false}
          onClick={() => fileInputRef.current?.click()}
        >
          <span className="text-xs">Upload</span>
        </ToolbarButton>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>
      <div className="px-4 py-4">
        {isUploading && (
          <div className="mb-3 flex items-center gap-2 text-xs text-white/60">
            <span className="h-2 w-2 animate-pulse rounded-full bg-neon"></span>
            Uploading image...
          </div>
        )}
        <EditorContent editor={editor} />
      </div>

      <BubbleMenu
        editor={editor}
        tippyOptions={{ duration: 150, placement: "top" }}
        className="bubble-toolbar"
        shouldShow={({ state }) => !state.selection.empty}
      >
        <BubbleButton
          label="Bold"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <FiBold />
        </BubbleButton>
        <BubbleButton
          label="Italic"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <FiItalic />
        </BubbleButton>
        <BubbleButton
          label="Link"
          active={editor.isActive("link")}
          onClick={setLink}
        >
          <FiLink />
        </BubbleButton>
      </BubbleMenu>

      {menuState.open && (
        <div
          ref={menuRef}
          className="slash-menu"
          style={{ top: menuState.y, left: menuState.x }}
        >
          <div className="slash-menu-search">
            <FiSearch />
            <input
              placeholder="Search actions"
              value={slashQuery}
              onChange={(event) => {
                setSlashQuery(event.target.value);
                setMenuState((prev) => ({ ...prev, index: 0 }));
              }}
            />
          </div>
          <div className="slash-menu-list">
            {filteredItems.length === 0 && (
              <div className="slash-menu-empty">No matches</div>
            )}
            {filteredItems.map((item, idx) => (
              <button
                key={item.label}
                type="button"
                className={`slash-menu-item ${idx === menuState.index ? "active" : ""}`}
                onClick={() => {
                  if (slashFromRef.current !== null) {
                    editor.chain().focus().deleteRange({
                      from: slashFromRef.current,
                      to: slashFromRef.current + 1
                    }).run();
                  }
                  item.action(editor);
                  setMenuState((prev) => ({ ...prev, open: false }));
                  setSlashQuery("");
                }}
              >
                <span className="slash-icon">{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default RichTextEditor;
