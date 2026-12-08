// The one button for the public site. Styles live in index.css (.btn-primary, .btn-outline, .btn-danger, .btn-sm).
// With href it renders a link. External links open in a new tab.
const VARIANT_CLASSES = {
  primary: "btn-primary",
  outline: "btn-outline",
  danger: "btn-danger",
};

function Button({ variant = "primary", size = "md", href, type = "button", className = "", children, ...rest }) {
  const variantClass = VARIANT_CLASSES[variant];
  if (variantClass === undefined) throw new Error(`Unknown Button variant: ${variant}`);

  const classes = [variantClass, size === "sm" ? "btn-sm" : "", className].filter(Boolean).join(" ");

  if (href !== undefined) {
    const isExternal = /^https?:\/\//.test(href);
    const externalProps = isExternal ? { target: "_blank", rel: "noreferrer" } : {};
    return (
      <a href={href} className={classes} {...externalProps} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
