import "primereact/resources/themes/lara-dark-amber/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

import "./WinnersPage.css";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useViewport } from "../../context/ViewportContext";
import {
  phase_left,
  winner_bckg,
  winner_bckg_desktop,
  winner_weapon_phantom_osiris,
  winner_weapon_bk57_space_race,
  winner_weapon_qq9_sigrun,
  winner_weapon_fennec_death_engine,
  winner_weapon_locus_schism,
  winner_weapon_dl_q33_deep_shark,
  winner_weapon_nikto_stronghold,
  winner_weapon_dark_shepherd_astral_marauder,
  winner_weapon_cr56_amax_feral_tusk,
  winner_title,

} from "../../assets/assetsDirectory";
import Reveal from "../../components/Reveal/Reveal";
import { winnersData } from "../../utils/winnersData";

import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";

// Imagen del arma por recompensa, para la columna "Imagen" de la tabla.
// Recompensas sin imagen todavia (falta que nos pasen el arte): se renderiza
// un casillero vacio en vez de un <img> roto.
const WEAPON_IMAGE_BY_REWARD = {
  "Phantom - Osiris": winner_weapon_phantom_osiris,
  "BK 57 - Space Race": winner_weapon_bk57_space_race,
  "QQ9 - Sigrun": winner_weapon_qq9_sigrun,
  "Fennec - Death Engine": winner_weapon_fennec_death_engine,
  "Locus - Schism": winner_weapon_locus_schism,
  "DL Q33 - Deep Shark": winner_weapon_dl_q33_deep_shark,
  "Nikto - Stronghold": winner_weapon_nikto_stronghold,
  "Dark Shepherd - Astral Marauder": winner_weapon_dark_shepherd_astral_marauder,
  "CR-56 AMAX - Feral Tusk": winner_weapon_cr56_amax_feral_tusk,
};

const WeaponImage = ({ reward, onClick }) => {
  const src = WEAPON_IMAGE_BY_REWARD[reward];
  if (!src) return <div className="winnersPage-weapon-img winnersPage-weapon-img--missing" />;
  return (
    <img
      src={src}
      alt={reward}
      className="winnersPage-weapon-img"
      onClick={onClick}
    />
  );
};

const rewardOptions = [...new Set(winnersData.map((winner) => winner.reward))].map(
  (reward) => ({ value: reward, label: reward }),
);

// Un grupo por recompensa, en el mismo orden en que aparecen en winnersData.
const rewardGroups = rewardOptions.map(({ value: reward }) => ({
  reward,
  winners: winnersData.filter((winner) => winner.reward === reward),
}));

const WinnersPage = () => {
  const { isMobile } = useViewport();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [rewardFilter, setRewardFilter] = useState(null);
  // Guardamos la recompensa activa (no el indice) para que al limpiar el
  // buscador se vuelva a la misma arma en la que estabamos en vez de saltar
  // siempre a la primera.
  const [activeReward, setActiveReward] = useState(rewardGroups[0]?.reward ?? null);
  const [imagePreviewOpen, setImagePreviewOpen] = useState(false);

  // La paginacion siempre recorre las 9 armas, sin saltarse ninguna aunque
  // el buscador no tenga resultados para alguna: lo unico que cambia con la
  // busqueda es que nombres se muestran dentro de cada pagina.
  const pageCount = rewardGroups.length;
  const page = useMemo(() => {
    const index = rewardGroups.findIndex((group) => group.reward === activeReward);
    return index === -1 ? 0 : index;
  }, [activeReward]);

  const currentGroup = rewardGroups[page] ?? null;

  const visibleWinners = useMemo(() => {
    if (!currentGroup) return [];
    const term = search.trim().toLowerCase();
    if (!term) return currentGroup.winners;
    if (currentGroup.reward.toLowerCase().includes(term)) return currentGroup.winners;
    return currentGroup.winners.filter((winner) =>
      winner.username.toLowerCase().includes(term)
    );
  }, [currentGroup, search]);

  // Si cambia el arma que se esta mostrando con el visor de imagen abierto,
  // lo cerramos para no dejarlo mostrando el arma anterior.
  useEffect(() => {
    setImagePreviewOpen(false);
  }, [currentGroup?.reward]);

  useEffect(() => {
    if (!imagePreviewOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setImagePreviewOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [imagePreviewOpen]);

  const goToPage = (index) => {
    const clamped = Math.min(Math.max(index, 0), pageCount - 1);
    const group = rewardGroups[clamped];
    if (group) setActiveReward(group.reward);
    setRewardFilter(null);
  };

  const handleRewardJump = (reward) => {
    setRewardFilter(reward);
    setActiveReward(reward);
  };

  return (
    <div
      className="general-page"
      style={{
        backgroundImage: `url(${isMobile ? winner_bckg : winner_bckg_desktop})`,
        minHeight: "648px",
        marginTop: "0px",
        paddingTop: isMobile ? "100px" : "150px",
        justifyContent: "flex-start",
        backgroundRepeat: "repeat-y",
        backgroundPosition: "top",
        backgroundSize: "100% auto",
        paddingBottom: "40px",
      }}
    >
      <div className="phase-left-container">
        <Reveal>
          <img
            src={phase_left}
            alt="back"
            className="phase-left"
            onClick={() => {
              navigate("/");
              document.body.scrollTop = 0;
              document.documentElement.scrollTop = 0;
            }}
          ></img>
        </Reveal>
      </div>

           <Reveal>
            <img
              loading="lazy"
              src={winner_title}
              alt="Intro Winner"
              className="winners-title"
              style={{  top: "-20px", left: "0px" }}
            />
          </Reveal>


      <div className="winnersPage-content">
        <div className="winnersPage-toolbar">
          <div className="winnersPage-search-wrap">
            <InputText
              className="winnersPage-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar usuario o recompensa"
            />
            {search && (
              <button
                type="button"
                className="winnersPage-search-clear"
                onClick={() => setSearch("")}
                aria-label="Limpiar búsqueda"
              >
                <i className="pi pi-times" />
              </button>
            )}
          </div>

          <Dropdown
            value={rewardFilter}
            options={rewardOptions}
            optionLabel="label"
            optionValue="value"
            onChange={(e) => handleRewardJump(e.value)}
            placeholder="Recompensa"
            showClear
            className="winnersPage-filter"
          />
        </div>

        {currentGroup && (
          <section className="winnersPage-group">
            <div className="winnersPage-group-header">
              <WeaponImage
                reward={currentGroup.reward}
                onClick={() => setImagePreviewOpen(true)}
              />
              <h2 className="winnersPage-group-title">
                Tabla de ganadores: {currentGroup.reward}
              </h2>
            </div>

            {visibleWinners.length > 0 ? (
              <div className="winnersPage-names-grid">
                {visibleWinners.map((winner) => (
                  <div key={winner.number} className="winnersPage-name-cell">
                    {winner.username}
                  </div>
                ))}
              </div>
            ) : (
              <p className="winnersPage-empty">
                No se encontraron ganadores con esos filtros.
              </p>
            )}

            <div className="winnersPage-pagination">
              <button
                type="button"
                className="winnersPage-page-btn"
                onClick={() => goToPage(page - 1)}
                disabled={page <= 0}
                aria-label="Arma anterior"
              >
                <i className="pi pi-chevron-left" />
              </button>
              <span className="winnersPage-page-indicator">
                {page + 1} / {pageCount}
              </span>
              <button
                type="button"
                className="winnersPage-page-btn"
                onClick={() => goToPage(page + 1)}
                disabled={page >= pageCount - 1}
                aria-label="Siguiente arma"
              >
                <i className="pi pi-chevron-right" />
              </button>
            </div>
          </section>
        )}
      </div>

      {imagePreviewOpen && currentGroup && (
        <div
          className="winnersPage-image-overlay"
          onClick={() => setImagePreviewOpen(false)}
        >
          <div
            className="winnersPage-image-overlay-wrap"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="winnersPage-image-overlay-close"
              onClick={() => setImagePreviewOpen(false)}
              aria-label="Cerrar"
            >
              <i className="pi pi-times" />
            </button>
            <img
              src={WEAPON_IMAGE_BY_REWARD[currentGroup.reward]}
              alt={currentGroup.reward}
              className="winnersPage-image-overlay-img"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default WinnersPage;
