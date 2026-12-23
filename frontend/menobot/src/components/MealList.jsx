function MealList({ items }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {items.map((meal) => (
        <li key={meal.name} className="rounded-xl border border-slate-100 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">{meal.name}</h3>
          <p className="mt-1 text-sm leading-6 text-slate-600">{meal.benefit}</p>
        </li>
      ))}
    </ul>
  )
}

export default MealList
