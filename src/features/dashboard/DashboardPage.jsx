import { useState } from "react";
import { config } from "../../../wildfind.config.js";
import itemsCrackImage from "../../assets/images/Bottom_Rectangle_Crack.png";
import heroCrackImage from "../../assets/images/Header_Crack.png";
import BrandLogo from "../../components/Brand/BrandLogo";
import { CATEGORIES } from "../../constants/categories";
import { useList } from "../../hooks/useList";
import { LISTS } from "../../services/lists";
import { matchesSearch } from "../../utils/search";
import CategoryCard from "./CategoryCard";
import FilterPanel from "./FilterPanel";
import ItemCard from "./ItemCard";
import ItemSearchBar from "./ItemSearchBar";
import Wave from "./Wave";
import styles from "./DashboardPage.module.css";

const [firstWord, secondWord = ""] = config.wordmark;

const DashboardPage = () => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(""); // Empty when there is no filter
  const { items } = useList(LISTS.publicItems); // Oldest first

  const visibleItems = items
    .filter((item) => !category || item.category === category)
    .filter((item) => matchesSearch([item.title, item.category, item.location], search));

  return (
    <div className={styles.page}>
      <BrandLogo className={styles.logo} />

      <div className={styles.hero}>
        <div className={styles.background} />
        <div className={styles.tint} />

        <div className={styles.heroContent}>
          <img src={heroCrackImage} alt="header_crack" className={styles.heroCrack} />
          <div className={styles.heroWords}>
            <div className={styles.heroWild}>{firstWord}</div>
            <div className={styles.heroFind}>{secondWord}</div>
          </div>

          <div className={styles.heroHeading}>
            <div className={styles.heroTitle}>Find your lost items</div>
            <div className={styles.heroSubtitle}>Lost item each category</div>
          </div>

          <div className={styles.categories}>
            {CATEGORIES.map(({ name, emoji }) => (
              <CategoryCard
                key={name}
                title={name}
                count={items.filter((item) => item.category === name).length}
                emoji={emoji}
              />
            ))}
          </div>
        </div>
      </div>

      <div className={styles.items}>
        <div className={styles.itemsBackground}>
          <img src={itemsCrackImage} alt="bottom_rectangle" className={styles.itemsCrack} />
        </div>

        <div className={styles.itemsWords}>
          <div className={styles.itemsWild}>{firstWord}</div>
          <div className={styles.itemsFind}>{secondWord}</div>
        </div>

        {isFilterOpen && <FilterPanel category={category} onSelect={setCategory} />}

        <div className={styles.wave}>
          <Wave />
        </div>

        <div className={styles.itemsHeader}>
          <h2 className={styles.itemsTitle}>Items Lost</h2>
          <div className={styles.searchBox}>
            <ItemSearchBar
              search={search}
              onSearch={setSearch}
              isFiltered={category !== ""}
              onToggleFilter={() => setIsFilterOpen((isOpen) => !isOpen)}
            />
          </div>
        </div>

        <div className={styles.grid}>
          {visibleItems.length > 0 ? (
            visibleItems.map((item) => <ItemCard key={item.id} item={item} />)
          ) : (
            <p>No items found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
