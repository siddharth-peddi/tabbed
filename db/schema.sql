CREATE TABLE tabs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paid_by     UUID,
  tax_cents   INTEGER NOT NULL DEFAULT 0 CHECK (tax_cents >= 0),
  tip_cents   INTEGER NOT NULL DEFAULT 0 CHECK (tip_cents >= 0),
  split_tip   BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE people (
  id      UUID PRIMARY KEY,
  tab_id  UUID NOT NULL REFERENCES tabs(id) ON DELETE CASCADE,
  name    TEXT NOT NULL
);

CREATE TABLE items (
  id           UUID PRIMARY KEY,
  tab_id       UUID NOT NULL REFERENCES tabs(id) ON DELETE CASCADE,
  name         TEXT NOT NULL,
  price_cents  INTEGER NOT NULL CHECK (price_cents > 0)
);

CREATE TABLE item_splits (
  item_id    UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  person_id  UUID NOT NULL REFERENCES people(id) ON DELETE CASCADE,
  PRIMARY KEY (item_id, person_id)
);