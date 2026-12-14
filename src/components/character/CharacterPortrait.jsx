import AvatarPortrait from "./AvatarPortrait";
import "./avatar.css";

export default function CharacterPortrait({ portrait = "wanderer", avatar, className = "", label, animated = false }) {
  return <AvatarPortrait avatar={avatar} portrait={portrait} className={className} label={label} animated={animated} />;
}
