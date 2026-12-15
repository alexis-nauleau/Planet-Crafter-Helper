import "./SteamLink.css";

interface SteamLinkProps {
  appId: number;
  label?: string;
}

export default function SteamLink({ appId, label = "Voir sur Steam" }: SteamLinkProps) {
  return (
    <a
      className="steam-link"
      href={`https://store.steampowered.com/app/${appId}/`}
      target="_blank"
      rel="noreferrer"
    >
      <img src="/images/logo_steam.svg" alt="" width={54} height={18} />
      {label}
      <span className="visually-hidden">(ouvre le magasin Steam dans un nouvel onglet)</span>
    </a>
  );
}