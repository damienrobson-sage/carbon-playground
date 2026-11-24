import Box from "carbon-react/esm/components/box";
import Typography from "carbon-react/esm/components/typography";
import Icon from "carbon-react/esm/components/icon";
import { useState } from "react";
import styles from "./TreeView.module.css";

type TreeNode = {
  children?: TreeNode[];
  href?: string;
  id: string;
  label: string;
};

type TreeViewProps = {
  ariaLabelledBy?: string;
  id: string;
  items: TreeNode[];
};

const items: TreeNode[] = [
  {
    id: "item-1",
    label: "Item 1",
    children: [
      {
        id: "item-1.1",
        label: "Item 1.1",
        children: [
          {
            id: "item-1.1.1",
            label: "Item 1.1.1",
            href: "#",
          },
          {
            id: "item-1.1.2",
            label: "Item 1.1.2",
          },
        ],
      },
      { id: "item-1.2", label: "Item 1.2" },
      {
        id: "item-1.3",
        label: "Item 1.3",
        href: "#",
      },
    ],
  },
  {
    id: "item-2",
    label: "Item 2",
  },
];

const TreeViewItem = ({ children, href, id, label }: TreeNode) => {
  const [expanded, setExpanded] = useState<boolean>(false);
  const hasChildren = Boolean(children?.length);

  return (
    <li className={styles.item}>
      {hasChildren ? (
        <>
          <button
            className={styles.toggle}
            type="button"
            aria-controls={id}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
            role="treeitem"
          >
            <span className={styles.icon} aria-hidden="true">
              <Icon size="small" type="chevron_right" />
            </span>
            <span>{label}</span>
          </button>

          {expanded && children && (
            <TreeView ariaLabelledBy={id} id={id} items={children} />
          )}
        </>
      ) : href ? (
        <a className={styles.link} href={href}>
          {label}
        </a>
      ) : (
        <span className={styles.label}>{label}</span>
      )}
    </li>
  );
};

const TreeView = ({ ariaLabelledBy, id, items }: TreeViewProps) => {
  return (
    <ul
      aria-labelledby={ariaLabelledBy}
      className={styles.tree}
      id={id}
      role="tree"
    >
      {items.map((item) => (
        <TreeViewItem key={item.id} {...item} />
      ))}
    </ul>
  );
};

const TreeViewItemComponent = () => {
  return (
    <Box>
      <Typography variant="h2">Tree View Component</Typography>
      <TreeView id="root" items={items} />
    </Box>
  );
};

export default TreeViewItemComponent;
