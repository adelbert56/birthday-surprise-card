window.loadBirthdayData = async () => {
  const [cardResponse, giftResponse, propResponse] = await Promise.all([
    fetch('cards.json', {cache:'no-store'}),
    fetch('gifts.json', {cache:'no-store'}),
    fetch('props.json', {cache:'no-store'})
  ]);
  if (!cardResponse.ok || !giftResponse.ok || !propResponse.ok) throw new Error('Card data unavailable');
  const [cards, gifts, props] = await Promise.all([cardResponse.json(), giftResponse.json(), propResponse.json()]);
  if (!cards || Object.keys(cards).length < 2 || !Array.isArray(gifts) || gifts.length !== 14 || !Array.isArray(props) || props.length !== 3) throw new Error('Card data incomplete');
  return {cards, gifts, props};
};
