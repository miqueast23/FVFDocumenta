import { createStore } from 'vuex'
import auth from './modules/auth'
import players from './modules/players'
import teams from './modules/teams'
import documents from './modules/documents'
import convocations from './modules/convocations'
import notifications from './modules/notifications'

export default createStore({
  modules: {
    auth,
    players,
    teams,
    documents,
    convocations,
    notifications
  }
})
