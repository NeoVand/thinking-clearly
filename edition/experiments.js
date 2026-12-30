/* Each little exercise is local to the currently open story. */
;(() => {
  const button = (label, attrs = '') => `<button type="button" ${attrs}>${label}</button>`
  const status = text => `<p class="exp-answer" role="status" aria-atomic="true">${text}</p>`
  const press = (control, state) => control.setAttribute('aria-pressed', String(state))

  // The reader calls mount for every article, including those without a study.
  // Resolve each companion engraving through the same file / offline catalogue
  // as the other night plates. CSS can then swap it without remounting a study.
  function lightSpots(root, id) {
    const spots = ['quill', 'rose', 'quotes', 'scope', 'book']
    for (const mark of root.querySelectorAll('.folio .spot')) {
      const key = mark.matches('.exercise-print') ? id : spots.find(name => mark.classList.contains(name))
      if (key) mark.style.setProperty('--night-spot', `url("${nightPrint('reader-' + key)}")`)
    }
  }

  const studies = new Map([
    ['confirmation', {
      title: 'Can you break the rule?',
      question: 'The numbers <b>2, 4, 6</b> fit a secret rule. Your hunch is “add two.” Which set would you test?',
      controls: `
        <div class="exp-picks" role="group" aria-label="Test a set of numbers">
          ${['4, 6, 8', '1, 4, 9', '9, 7, 5'].map(set => button(set, 'aria-pressed="false"')).join('')}
        </div>
        ${status('Pick a set to see whether it fits.')}`,
      mount(el, answer) {
        const feedback = [
          'Yes. That fits “add two” and “any increasing sequence.” Try a set the two rules disagree on.',
          'Yes! Any increasing sequence fits. Here the jumps are three and five. There goes “add two.”',
          'No. Both “add two” and “any increasing sequence” fail here. Which set could tell them apart?'
        ]
        const choices = el.querySelectorAll('button')
        choices.forEach((choice, i) => choice.addEventListener('click', () => {
          choices.forEach(other => press(other, other === choice))
          answer.textContent = feedback[i]
        }))
      }
    }],
    ['social-proof', {
      title: 'Who tasted the pie?',
      question: 'Six food blogs call the cherry pie “the best in town.” How many independent opinions are you getting?',
      controls: `
        <div class="exp-pair">
          <span class="exp-quotes" aria-hidden="true">${'<i>“</i>'.repeat(6)}</span>
          ${button('Trace the reviews', 'class="exp-switch"')}
        </div>
        ${status('Six glowing write-ups. How many forks?')}`,
      mount(el, answer) {
        const control = el.querySelector('button')
        control.addEventListener('click', () => {
          const traced = el.classList.toggle('exp-traced')
          control.textContent = traced ? 'Show all six' : 'Trace the reviews'
          answer.textContent = traced
            ? 'One writer ate the pie. The other five quoted her. That’s one review in six places.'
            : 'Six glowing write-ups. How many forks?'
        })
      }
    }],
    ['anchoring', {
      title: 'Still a bargain?',
      question: 'You’d pay up to $40 for a desk lamp. The shop has it on sale. Try changing the old price on the tag.',
      controls: `
        <div class="exp-pair">
          <span class="exp-price">
            <span class="sr">Old price</span><s>$240</s>
            <span class="sr">Sale price</span><b>$48</b>
          </span>
          ${button('Change old price', 'class="exp-switch"')}
        </div>
        ${status('Would you buy it at 80% off?')}`,
      mount(el, answer) {
        const old = el.querySelector('s')
        el.querySelector('button').addEventListener('click', () => {
          const lower = old.textContent === '$240'
          old.textContent = lower ? '$60' : '$240'
          answer.textContent = lower
            ? 'Down from $60, it’s 20% off. Less tempting? You’d still pay $48, or $8 over your limit.'
            : 'Down from $240, it’s 80% off. The discount grew. You’d still pay the same $48.'
        })
      }
    }],
    ['sunk-cost', {
      title: 'Does the old bill matter?',
      question: 'Repair your radio for $90 or buy an equally good one for $70. Change what you’ve already spent and compare the totals.',
      controls: `
        <label class="exp-bill">
          <span>Already spent</span>
          <input type="range" min="0" max="500" step="10" value="120" aria-valuetext="$120">
          <b aria-hidden="true">$120</b>
        </label>
        ${status('With repairs you’ll have spent $210 in all. With a replacement, $190. Replacing saves $20.')}`,
      mount(el, answer) {
        const slider = el.querySelector('input')
        const bill = el.querySelector('b')
        slider.addEventListener('input', () => {
          const cost = Number(slider.value)
          bill.textContent = '$' + cost
          slider.setAttribute('aria-valuetext', bill.textContent)
          answer.textContent = `With repairs you’ll have spent $${cost + 90} in all. With a replacement, $${cost + 70}. Replacing saves $20.`
        })
      }
    }],
    ['planning', {
      title: 'Can you finish by noon?',
      question: 'It’s eleven. The birthday cake needs half an hour in the oven. Add the other steps to see when it’ll be ready.',
      controls: `
        <div class="exp-steps" role="group" aria-label="Include steps in the baking plan">
          ${[['Mix', 15], ['Cool', 20], ['Frost', 10]].map(([name, minutes]) =>
            button(`<b>${name}</b> ${minutes} min`, `aria-pressed="false" data-minutes="${minutes}"`)
          ).join('')}
        </div>
        ${status('11:30 am. So far, you’ve counted only the baking time.')}`,
      mount(el, answer) {
        const steps = [...el.querySelectorAll('button')]
        const included = step => step.getAttribute('aria-pressed') === 'true'
        steps.forEach(step => step.addEventListener('click', () => {
          press(step, !included(step))
          const chosen = steps.filter(included)
          const minutes = chosen.reduce((sum, item) => sum + Number(item.dataset.minutes), 30)
          const hour = minutes < 60 ? 11 : 12
          const clock = `${hour}:${String(minutes % 60).padStart(2, '0')} ${hour === 11 ? 'am' : 'pm'}`
          const note = chosen.length === steps.length
            ? 'To finish by noon, start at 10:45.'
            : chosen.length === 0 ? 'You’ve counted only the baking time.' : 'What’s still missing?'
          answer.textContent = `${clock}. ${minutes} minutes in all. ${note}`
        }))
      }
    }]
  ])

  window.experiments = {
    markup(id) {
      const study = studies.get(id)
      if (!study) return ''
      return `<section class="experiment" data-experiment="${id}" aria-labelledby="exp-title-${id}">
        <img class="spot exercise-print" src="${etching(id)}" alt="">
        <div class="exp-intro">
          <h2 id="exp-title-${id}">${study.title}</h2>
          <p>${study.question}</p>
        </div>
        <div class="exp-controls">${study.controls}</div>
      </section>`
    },
    mount(root, id) {
      lightSpots(root, id)
      const study = studies.get(id)
      if (!study) return
      const el = root.querySelector(`[data-experiment="${id}"]`)
      if (!el || el.dataset.ready) return
      study.mount(el, el.querySelector('.exp-answer'))
      el.dataset.ready = 'true'
    }
  }
})()
