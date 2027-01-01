import { useState } from "react";
import Button from "./Button";

// "filters" is what is chosen now; "onChange" tells the page about a new choice
export default function FilterPanel({ categories, choices, filters, onChange, onClear }) {
  const [open, setOpen] = useState(false); // only matters on phones

  const pick = (name, value) => onChange({ [name]: filters[name] === value ? "" : value });

  function applyPrice(event) {
    event.preventDefault();
    const form = new FormData(event.target);
    onChange({ min: form.get("min"), max: form.get("max") });
  }

  const group = (title, name, options) => (
    <fieldset>
      <legend>{title}</legend>
      <div className="chips">
        {options.map(([value, label]) => (
          <Button
            key={value}
            className={filters[name] === value ? "chosen" : ""}
            aria-pressed={filters[name] === value}
            onClick={() => pick(name, value)}
          >
            {label}
          </Button>
        ))}
      </div>
    </fieldset>
  );

  return (
    <aside className="filters">
      <Button className="filter-toggle" full aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Hide filters" : "Show filters"}
      </Button>
      <div className={open ? "filter-body open" : "filter-body"}>
        {group("Category", "category", categories.map((c) => [c.slug, c.name]))}
        {group("Size", "size", choices.sizes.map((s) => [s, s]))}
        {group("Colour", "colour", choices.colours.map((c) => [c, c]))}
        {group("Offers", "sale", [["1", "On sale"]])}

        <fieldset>
          <legend>Price (GHS)</legend>
          {/* the key resets the boxes when the filters are cleared */}
          <form className="price-range" onSubmit={applyPrice} key={`${filters.min}-${filters.max}`}>
            <input name="min" type="number" min="0" placeholder="From" aria-label="Lowest price" defaultValue={filters.min} />
            <input name="max" type="number" min="0" placeholder="To" aria-label="Highest price" defaultValue={filters.max} />
            <button className="button">Go</button>
          </form>
        </fieldset>

        <Button full onClick={onClear}>Clear filters</Button>
      </div>
    </aside>
  );
}
