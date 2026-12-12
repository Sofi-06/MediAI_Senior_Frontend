import Icon from '../ui/Icon';
export default function ProfileField({
  label,
  hideLabel,
  icon,
  prefix,
  inputRef,
  onChange,
  ...props
}) {
  return <label className={`profile-field ${hideLabel ? 'field-without-label' : ''}`}><span className={hideLabel ? 'sr-only' : ''}>{label}</span><span className="profile-field-control"><Icon name={icon} size={23} />{prefix && <span className="field-prefix">{prefix}</span>}<input ref={inputRef} {...props} aria-label={label} onChange={event => onChange(event.target.value)} /></span></label>;
}
