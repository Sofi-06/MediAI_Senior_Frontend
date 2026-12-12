import Icon from './Icon';
export default function Button({
  children,
  icon,
  secondary,
  className = '',
  ...props
}) {
  return <button className={`button ${secondary ? 'secondary' : 'primary'} ${className}`} {...props}>{icon && <Icon name={icon} />}{children}</button>;
}
