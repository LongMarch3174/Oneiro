import { colors } from "./services/palette";
import { IoColorPaletteOutline } from "react-icons/io5";
import Scenery, { scenes, chooseScene } from "./components/Scenery";
import { FONT_DISPLAY_NAMES } from "./services/constants";
import { useState, useEffect, useMemo } from "react";
import "animate.css";
import "./App.css";
import PoemDisplay from "./components/PoemDisplay";
import SettingsPanel from "./components/SettingsPanel";
import BookmarkBar from "./components/BookmarkBar";
import QuickSitesBar from "./components/QuickSitesBar";
import { useTheme } from "./hooks/useTheme";
import { useFont } from "./hooks/useFont";
import { useGuide } from "./hooks/useGuide";
import { useBookmarks } from "./hooks/useBookmarks";
import { useBookmarkSettings } from "./hooks/useBookmarkSettings";
import { useQuickSites } from "./hooks/useQuickSites";
import { useResponsiveRows } from "./hooks/useResponsiveRows";
import { localPoem } from "./services/localPoetry";
import { buildSearchUrl, usePoemPreferences } from "./hooks/usePoemPreferences";

import classicPoems from "sentences-bundle/sentences/i.json";
import { IoPauseOutline, IoPlayOutline } from "react-icons/io5";

const classics = new Map(classicPoems.map(item => [item.uuid, item]));

export default function App() {
  useTheme();
  const { currentFont, toggleFont } = useFont();
  const { bookmarks, loading } = useBookmarks();
  const {
    visibleRows, isExpanded, toggleExpand, cycleVisibleRows,
    iconType, toggleIconType,
    showBookmarks, toggleShowBookmarks,
    showQuickSites, toggleShowQuickSites,
    maxIconsPerRow, setMaxIconsPerRow,
  } = useBookmarkSettings();
  const { sites, addSite, editSite, removeSite } = useQuickSites();
  const [isQuickSitesExpanded, setIsQuickSitesExpanded] = useState(false);
  const { safeBookmarkRows, safeQuickSiteRows } = useResponsiveRows(
    visibleRows, showBookmarks, showQuickSites, sites.length
  );
  
  const {
    favoriteContentUuids,
    favoriteContentSet,
    showFavoriteContentsOnly,
    poemSearchEngine,
    poemSearchEngineLabel,
    toggleFavoriteContent,
    toggleFavoriteContentsOnly,
    cyclePoemSearchEngine,
  } = usePoemPreferences();
  
  const [poem, setPoem] = useState(null);
  const [isAnimating, setIsAnimating] = useState(true);

  const [tone, setTone] = useState(() => Math.floor(Math.random() * colors.length));
  const toggleBookmark = () => poem?.uuid && toggleFavoriteContent(poem.uuid);
  const isCurrentContentBookmarked = favoriteContentSet.has(poem?.uuid);
  const savedPoems = useMemo(() => favoriteContentUuids.filter(id =>
    typeof id === "string" && (id.startsWith("local:") || classics.has(id))
  ), [favoriteContentUuids]);
  const favorites = showFavoriteContentsOnly ? savedPoems.join("|") : "";
  const [paused, setPaused] = useState(() => localStorage.getItem("mountainsPaused") === "true");
  const [scene, setScene] = useState(chooseScene);
  useEffect(() => {
    sessionStorage.setItem("lastScene", scene);
    localStorage.setItem("lastScene", scene);
  }, [scene]);

  useEffect(() => {
    let active = true;
    const ids = favorites ? favorites.split("|") : [];
    const id = ids[Math.floor(Math.random() * ids.length)];
    const showClassic = (item) => {
      if (active) setPoem({ uuid: item.uuid, title: item.hitokoto, from: item.from, who: item.from_who });
    };
    if (classics.has(id)) {
      showClassic(classics.get(id));
    } else {
      localPoem(id).then(value => {
        if (active) setPoem(value);
      }).catch(() => showClassic(classicPoems[Math.floor(Math.random() * classicPoems.length)]));
    }
    return () => { active = false; };
  }, [favorites]);

  useGuide();

  useEffect(() => {
    if (!poem) return;
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 1000);
    return () => clearTimeout(timer);
  }, [poem?.title]);

  

  const displayPoem = poem || {
    title: '欢迎使用 Oneiro',
    from: '',
    who: '',
    contentType: 'other',
    contentTypeName: '其他',
    categoryName: '欢迎',
    analysis: {
      emotion: 'neutral',
      length: 6,
      wordCount: 2,
      complexity: 1
    }
  };

  return (
      <div id="app" className="custom-font" style={{ "--custom-font-name": currentFont, "--tone": colors[tone][1] }}>
        <a className="skip-search" href="#web-query">跳到搜索框</a>
        <main className="min-h-screen flex flex-col items-center">
          <h1 className="sr-only">Oneiro 新标签页</h1>
          <Scenery key={scene} scene={scene} paused={paused} />
          <div className="scene-controls">
          <button className="tone-picker" title="切换传统色" onClick={() => setTone((tone + 1) % colors.length)}>
            {colors[tone][0]}
          </button>
          <button type="button" popoverTarget="traditional-colors" className="palette-trigger"
            aria-label="打开传统色板" title="打开传统色板">
            <IoColorPaletteOutline aria-hidden="true" />
          </button>
          <div popover="auto" id="traditional-colors" aria-label="中国传统色" role="group">
            {colors.map(([name, value], index) => (
              <button key={name} type="button" aria-pressed={index === tone}
                style={{ "--swatch": value }} title={name + " " + value}
                onClick={event => {
                  setTone(index);
                  event.currentTarget.parentElement.hidePopover();
                  document.querySelector(".palette-trigger").focus({ preventScroll: true });
                }}>
                <span aria-hidden="true" />{name}
              </button>
            ))}
          </div>
          <button type="button" className="scene-switch" title="切换背景"
            aria-label={"切换背景，当前为" + scenes[scene]}
            onClick={() => setScene(value => (value + 1) % scenes.length)}>
            {scenes[scene]}
            <svg aria-hidden="true" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M4 11a8 8 0 0 1 14-4l2 3m0-6v6h-6M20 13a8 8 0 0 1-14 4l-2-3m0 6v-6h6" />
            </svg>
          </button>
          <button className="motion-control" type="button"
            aria-label={paused ? "播放背景动画" : "暂停背景动画"}
            title={paused ? "播放背景动画" : "暂停背景动画"}
            onClick={() => {
              localStorage.setItem("mountainsPaused", String(!paused));
              setPaused(!paused);
            }}>
            {paused ? <IoPlayOutline aria-hidden="true" /> : <IoPauseOutline aria-hidden="true" />}
          </button>
          </div>
          <div className="verse-space" aria-live="polite">

          <PoemDisplay 
            poem={displayPoem} 
            isAnimating={isAnimating}
            onBookmark={toggleBookmark}
            isBookmarked={isCurrentContentBookmarked}
            searchEngine={poemSearchEngine}
          />

          </div>
          <form role="search" className="web-search" onSubmit={event => {
            event.preventDefault();
            const query = event.currentTarget.elements.query.value.trim();
            if (query) window.location.assign(buildSearchUrl(poemSearchEngine, query));
          }}>
            <input id="web-query" name="query" autoComplete="off" aria-label="搜索网页" placeholder={`用 ${poemSearchEngineLabel} 搜索…`} type="search" />
            <button type="submit" aria-label={poemSearchEngineLabel + "搜索"}>
              <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="10" cy="10" r="7" /><path d="M15 15L21 21" />
              </svg>
            </button>
          </form>
          <div className="sections-wrapper">
            {showBookmarks && (
              <>
                {bookmarks.length > 0 && <h2 className="section-label">收藏夹</h2>}
                <BookmarkBar
                  bookmarks={bookmarks}
                  loading={loading}
                  visibleRows={safeBookmarkRows}
                  isExpanded={isExpanded}
                  toggleExpand={toggleExpand}
                  iconType={iconType}
                  maxIconsPerRow={maxIconsPerRow}
                />
              </>
            )}

            {showQuickSites && (
              <>
                <h2 className="section-label">常用网站</h2>
                <QuickSitesBar
                  sites={sites}
                  addSite={addSite}
                  editSite={editSite}
                  removeSite={removeSite}
                  iconType={iconType}
                  visibleRows={safeQuickSiteRows}
                  isExpanded={isQuickSitesExpanded}
                  toggleExpand={() => setIsQuickSitesExpanded(prev => !prev)}
                  maxIconsPerRow={maxIconsPerRow}
                />
              </>
            )}
          </div>

        </main>

        <SettingsPanel
          onFontToggle={toggleFont}
          visibleRows={visibleRows}
          onRowsCycle={cycleVisibleRows}
          iconType={iconType}
          onIconTypeToggle={toggleIconType}
          showBookmarks={showBookmarks}
          onToggleBookmarks={toggleShowBookmarks}
          showQuickSites={showQuickSites}
          onToggleQuickSites={toggleShowQuickSites}
          maxIconsPerRow={maxIconsPerRow}
          onMaxIconsPerRowChange={setMaxIconsPerRow}
          bookmarks={bookmarks}
          favoriteContentCount={savedPoems.length}
          showFavoriteContentsOnly={showFavoriteContentsOnly && savedPoems.length > 0}
          onToggleFavoriteContentsOnly={toggleFavoriteContentsOnly}
          poemSearchEngineLabel={poemSearchEngineLabel}
          onSearchEngineCycle={cyclePoemSearchEngine}
        />

        <div className="fixed bottom-6 right-6 text-sm opacity-15 select-none pointer-events-none">
          {FONT_DISPLAY_NAMES[currentFont] || currentFont}
        </div>
      </div>
  );
}
