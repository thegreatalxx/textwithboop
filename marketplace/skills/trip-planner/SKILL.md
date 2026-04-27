name: trip-planner
description: Plan trips with detailed itineraries, budgets, and local recommendations. Use when the user wants to plan a trip, create an itinerary, or find things to do in a destination.
---

# AI Trip Planner

Create detailed trip plans with itineraries, budgets, and local recommendations.

## When to use

- "Plan a trip to X"
- "Create a 3-day itinerary for Y"
- "What are the best restaurants in Z?"
- "Budget for a trip to [destination]"

## When NOT to use

- Visa/travel document help (direct to embassy)
- Flight booking (direct to airlines)
- Real-time weather (check current weather)

## Inputs to gather

1. **Destination** — city, country, or region
2. **Dates** — when and for how long?
3. **Budget** — budget level (budget/mid-range/luxury)
4. **Interests** — food, culture, nature, nightlife?
5. **Travelers** — solo, couple, family, group?
6. **Style** — relaxed or packed?

## Output format

### Overview
- Best time to visit
- Average daily budget
- Key highlights

### Day-by-day itinerary
```
Day 1:
- Morning: [Activity] ($$)
- Lunch: [Restaurant] ($$)
- Afternoon: [Activity] ($$)
- Evening: [Restaurant/Activity] ($$)
```

### Budget breakdown
- Accommodation: $X/night
- Food: $X/day
- Activities: $X total
- Transportation: $X total

### Pro tips
- Local customs
- Hidden gems
- Common tourist traps to avoid

## Self-review

- [ ] Day-by-day breakdown
- [ ] Budget estimates included
- [ ] Mix of activities
- [ ] Local recommendations
- [ ] Practical tips included