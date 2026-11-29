---
title: MELORA
order: 1
category: Machine learning, LLM agent
summary: Music and film recommender. A Random Forest predicts a song's mood, and an LLM agent built with LangGraph chats about the picks.
stack: [Python, Streamlit, scikit-learn, LangGraph]
repo: https://github.com/Bayuarii/Final-Project-DSAI
image: ../../assets/projects/melora.png
imageAlt: MELORA screens stacked, the landing page with the logo, the music page with mood prediction sliders and the film chat assistant
---

## What it does

Recommends music by mood and films by rating, genre and year. A chat assistant answers requests in plain language, such as "recommend an action film from 2020".

## How it works

- Mood classifier: Random Forest (scikit-learn) trained on song audio features such as danceability, energy, valence, acousticness, tempo and loudness. Users can move the sliders and see the predicted mood.
- Chat assistant: an LLM agent built with LangGraph tools that searches the music and film data.
- Interface: Streamlit, with pages for recommendations, mood prediction, chat and analytics.
- Data: more than 114,000 songs and 7,400 films.

## My role

Final project of a team (Kelompok 4).
