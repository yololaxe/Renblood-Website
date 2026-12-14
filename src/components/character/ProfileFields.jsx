import CharacterPortrait from "./CharacterPortrait";
import AvatarCustomizer from "./AvatarCustomizer";

export function IdentityFields({ fields, setFields, errors, settings, avatarRevision, showAvatar = true }) {
  const change = event => setFields(old => ({ ...old, [event.target.name]: event.target.value }));
  const labels = { name: "Prénom RP", surname: "Nom RP", origin: "Origine du personnage", description: "Présentation" };
  return <><div className="registration-fields">{["name", "surname", "origin", "description"].map(key =>
    <label className={key === "description" ? "registration-wide" : ""} key={key} htmlFor={`profile-${key}`}>
      <span>{labels[key]} <small>{settings.required_fields.includes(key) ? "Obligatoire" : "Facultatif"}</small></span>
      {key === "description" ? <textarea id={`profile-${key}`} name={key} value={fields[key]} onChange={change} rows="5" maxLength={2000}
        aria-invalid={Boolean(errors[key])} aria-describedby={`hint-${key}`} placeholder="Quelques mots sur votre personnage, ses envies, son histoire…" /> :
        <input id={`profile-${key}`} name={key} value={fields[key]} onChange={change} maxLength={key === "origin" ? 120 : 60}
          autoComplete="off" aria-invalid={Boolean(errors[key])} aria-describedby={`hint-${key}`} />}
      <small id={`hint-${key}`} className={errors[key] ? "registration-error-text" : "registration-muted"}>
        {errors[key] || (key === "origin" ? "Une origine RP, sans attribution automatique de ville ou de maison." : key === "description" ? `${fields.description.length} / 2 000 caractères` : "Votre identité dans le royaume, pas votre identité Google.")}
      </small>
    </label>)}</div>
    {showAvatar && <AvatarCustomizer key={avatarRevision} value={fields.avatar} portrait={fields.portrait} name={[fields.name, fields.surname].filter(Boolean).join(" ")} error={errors.avatar}
      onChange={avatar => setFields(old => ({ ...old, avatar }))} />}</>;

}

export function CharacterPreview({ fields, minecraft, rank, rankLabel = "Rang actuel", showPortrait = true }) {
  return <aside className="registration-preview" aria-label="Aperçu du personnage">
    <p className="realm-eyebrow">Le registre / Votre empreinte</p>{showPortrait && <CharacterPortrait portrait={fields.portrait} avatar={fields.avatar} />}
    <h2>{fields.name || "Votre prénom"}<br /><em>{fields.surname || "Votre nom"}</em></h2>
    <p className="registration-preview-origin">{fields.origin || "Une histoire à écrire"}</p>
    <p className="registration-biography">{fields.description || "Le premier chapitre vous appartient."}</p>
    <dl><div><dt>Identité Minecraft</dt><dd>{minecraft?.verified ? minecraft.username : "À associer"}</dd></div>
      <div><dt>{rankLabel}</dt><dd>{rank || "Selon le registre"}</dd></div></dl>
  </aside>;
}
