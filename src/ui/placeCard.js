import portraitUrl from '../../WhatsApp Image 2026-12-04 at 15.40.38.jpeg';
import { museumStories } from '../data/museumStories.js';
import { createTheatrePlayer } from './theatrePlayer.js';

const placeTags = {
  statue: 'UN POÈME POUR MA MICHE DE PAIN',
  sanctuary: 'PORTRAIT DE MON GROS BEBE D\'AMOUR',
  museum: 'SOUVENIRS EN CHAPITRES',
  theatre: 'ECOUTE',
};

export function bindPlaceCard() {
  const card = document.querySelector('#place-card');
  const category = document.querySelector('#place-category');
  const title = document.querySelector('#place-title');
  const copy = document.querySelector('#place-copy');
  const image = document.querySelector('#place-image');
  const tag = document.querySelector('#place-tag');
  const theatrePlayer = document.querySelector('#theatre-player');
  const library = document.querySelector('#museum-library');
  const chapters = document.querySelector('#museum-chapters');
  const storyTitle = document.querySelector('#museum-story-title');
  const storyText = document.querySelector('#museum-story-text');
  const player = createTheatrePlayer();

  museumStories.forEach((story, index) => {
    const button = document.createElement('button');
    button.className = 'museum-chapter';
    button.type = 'button';
    button.textContent = `0${index + 1} · ${story.title}`;
    button.addEventListener('click', () => showStory(index));
    chapters.appendChild(button);
  });

  function showStory(index) {
    const story = museumStories[index];
    storyTitle.textContent = story.title;
    storyText.textContent = story.text;
    chapters.querySelectorAll('.museum-chapter').forEach((button, buttonIndex) => {
      button.classList.toggle('is-active', buttonIndex === index);
    });
  }

  function showPlace(place) {
    if (!place) return;
    if (place.id !== 'theatre') player.stop();
    category.textContent = place.category;
    title.textContent = place.title;
    copy.textContent = place.copy;
    const showPortrait = place.id === 'sanctuary';
    image.hidden = !showPortrait;
    if (showPortrait) image.src = portraitUrl;
    theatrePlayer.hidden = place.id !== 'theatre';
    copy.classList.toggle('place-card__poem', place.id === 'statue');
    tag.textContent = placeTags[place.id] ?? 'HISTOIRE À VENIR';
    library.hidden = place.id !== 'museum';
    if (place.id === 'museum') showStory(0);
    card.classList.add('is-visible');
  }

  return {
    showPlace,
    toggleMute: player.toggleMute,
    stopAudio: player.stop,
  };
}
