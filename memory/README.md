# LUMIO — Memory System

Local embeddings via TEI (e5-base-v2). Zero external API dependency.

## Memory Types

| Type | Description | Retention |
|------|-------------|-----------|
| `trade` | Trade outcomes with model outputs | Permanent |
| `skip` | Skipped tokens and outcomes | Permanent |
| `pattern` | Market patterns detected | 30 days |
| `entropy_sig` | Manipulation signatures | Permanent |
| `lesson` | Post-trade lessons learned | Permanent |
| `observation` | Market observations | 7 days |

## Architecture

```
memory/
├── embeddings/      # FAISS vector index
├── observations/    # Raw observations (JSON)
├── lessons/         # Post-trade analysis
├── system.mjs       # Memory system code
├── config.json      # Configuration
└── README.md
```

## No External Dependencies

Lumio's memory is entirely local. No OpenAI, no Pinecone. The alien trusts only its own brain.
