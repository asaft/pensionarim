import { useEffect, useState } from 'react'

const TYPING_DELAY = 300

// A text field that suggests towns or streets while typing (the ARIA combobox pattern).
// search(text, signal) resolves to suggestions with a label. onSelect gets the chosen suggestion.
// Any text is accepted, since the registry may not have every place. If the search fails, it's a plain field.
export default function AddressField({ id, label, value, onChange, search, onSelect, ...inputProps }) {
  // What to search for. Only typing sets it, so choosing a suggestion doesn't start another search.
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [active, setActive] = useState(-1)

  const open = suggestions.length > 0
  const listId = `${id}-list`
  const optionId = (index) => `${id}-option-${index}`

  useEffect(() => {
    if (!query.trim()) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      let found = []
      try {
        found = await search(query, controller.signal)
      } catch {
        // No suggestions; the member can still type the address.
      }
      if (controller.signal.aborted) return
      setSuggestions(found)
      setActive(-1)
    }, TYPING_DELAY)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  function close() {
    setQuery('')
    setSuggestions([])
    setActive(-1)
  }

  function choose(suggestion) {
    onSelect(suggestion)
    close()
  }

  function moveTo(index) {
    setActive(index)
    document.getElementById(optionId(index))?.scrollIntoView({ block: 'nearest' })
  }

  function handleKeyDown(e) {
    if (!open) return
    const last = suggestions.length - 1
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      moveTo(active >= last ? 0 : active + 1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      moveTo(active <= 0 ? last : active - 1)
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      choose(suggestions[active])
    } else if (e.key === 'Escape') {
      e.preventDefault()
      close()
    }
  }

  return (
    <div className="field autocomplete">
      <label htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={active >= 0 ? optionId(active) : undefined}
        value={value}
        onChange={(e) => {
          onChange(e.target.value)
          setQuery(e.target.value)
          if (!e.target.value.trim()) close()
        }}
        onKeyDown={handleKeyDown}
        onBlur={close}
      />
      <ul
        id={listId}
        className="autocomplete-list"
        role="listbox"
        aria-label={label}
        hidden={!open}
        // Keep focus in the field, so blur doesn't close the list before the click lands.
        onMouseDown={(e) => e.preventDefault()}
      >
        {suggestions.map((suggestion, index) => (
          <li
            key={suggestion.label}
            id={optionId(index)}
            role="option"
            aria-selected={index === active}
            className={index === active ? 'active' : undefined}
            onClick={() => choose(suggestion)}
          >
            {suggestion.label}
          </li>
        ))}
      </ul>
    </div>
  )
}
