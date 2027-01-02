// import type { MDXComponents } from 'mdx/types'

// const components: MDXComponents = {}

// export function useMDXComponents(): MDXComponents {
//   return components
// }
import type { MDXComponents } from "mdx/types";
import Image from "next/image";
import NextLink from "next/link";
import CopyButton from "./components/CopyButton";
import React from "react";

type HeadingProps = React.HTMLAttributes<HTMLHeadingElement> & {
  node?: unknown;
};

function stripNode(props: HeadingProps): React.HTMLAttributes<HTMLHeadingElement> {
  const { node: _node, ...rest } = props;
  void _node;
  return rest;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string") return node;

  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }

  if (React.isValidElement(node)) {
    const element = node as React.ReactElement<{ children?: React.ReactNode }>;
    return extractText(element.props.children);
  }

  return "";
}

type LinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href?: string;
  node?: unknown;
};

const linkClassName =
  "font-medium text-zinc-100 underline decoration-zinc-500 underline-offset-4 transition-colors hover:text-white hover:decoration-zinc-300";

function MdxLink({ href = "", className, children, node: _node, ...props }: LinkProps) {
  void _node;
  const classes = `${linkClassName} ${className ?? ""}`.trim();
  const isInternal = href.startsWith("/") || href.startsWith("#");

  if (isInternal) {
    return (
      <NextLink href={href} className={classes} {...props}>
        {children}
      </NextLink>
    );
  }

  const isExternal = href.startsWith("http://") || href.startsWith("https://");

  return (
    <a
      href={href}
      className={classes}
      {...(isExternal ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      {...props}
    >
      {children}
    </a>
  );
}

export function getMDXComponents(components: MDXComponents = {}): MDXComponents {
  return {
    h1: ({ children, className, ...props }: HeadingProps) => (
      <h1
        {...stripNode(props)}
        className={`text-5xl font-bold mt-8 mb-4 text-zinc-50 scroll-mt-24 ${className ?? ""}`}
      >
        {children}
      </h1>
    ),
    h2: ({ children, className, ...props }: HeadingProps) => (
      <h2
        {...stripNode(props)}
        className={`text-4xl font-bold mt-6 mb-3 text-zinc-100 scroll-mt-24 ${className ?? ""}`}
      >
        {children}
      </h2>
    ),
    h3: ({ children, className, ...props }: HeadingProps) => (
      <h3
        {...stripNode(props)}
        className={`text-3xl font-semibold mt-5 mb-2 text-zinc-200 scroll-mt-24 ${className ?? ""}`}
      >
        {children}
      </h3>
    ),
    h4: ({ children, className, ...props }: HeadingProps) => (
      <h4
        {...stripNode(props)}
        className={`text-2xl font-semibold mt-5 mb-2 text-zinc-200/80 scroll-mt-24 ${className ?? ""}`}
      >
        {children}
      </h4>
    ),
    p: ({ children }) => <p className="text-base leading-relaxed mb-4 text-zinc-300">{children}</p>,
    code: ({ children, className }) => (
      <code
        className={`${className} block w-full bg-transparent text-sm text-zinc-100 font-mono leading-relaxed`}
      >
        {children}
      </code>
    ),
    pre: ({ children }) => {
      const codeText = extractText(children);

      return (
        <div className="relative mb-4">
          <CopyButton text={codeText} />
          <pre className="bg-zinc-950 px-4 py-3 rounded-lg overflow-x-auto border border-zinc-200">
            {children}
          </pre>
        </div>
      );
    },
    ul: ({ children }) => (
      <ul className="list-disc list-inside mb-4 text-slate-300 space-y-2">{children}</ul>
    ),
    li: ({ children }) => <li className="ml-4">{children}</li>,
    a: MdxLink,
    Image,
    Link: MdxLink,
    ...components,
  };
}

// Keep the Next.js MDX convention available for any remaining direct imports.
export const useMDXComponents = getMDXComponents;
