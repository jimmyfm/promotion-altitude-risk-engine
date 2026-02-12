# ESCO/WEF Placeholder Pipeline

This project reserves `roles.alt_skill_framework` JSON for external skill taxonomies.

Suggested shape:

```json
{
  "framework": "ESCO",
  "version": "v1",
  "skills": [
    { "id": "esco:123", "name": "stakeholder management", "weight": 0.7 }
  ]
}
```

To enable:
1. Export ESCO or WEF skills into JSON.
2. Map role title -> skills list.
3. PATCH `/api/roles/:id` with `alt_skill_framework`.
