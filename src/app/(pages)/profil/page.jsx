export default function ProfilPage () {
    return (
        <div className="bg-white p-6 rounded-lg">
            <h3 className="text-xl font-bold mb-6 text-gray-800">Informations personnelles</h3>

            <form>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Prénom</label>
                    <input type="text" defaultValue="Prénom" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none" contentEditable={false}/>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Nom</label>
                    <input type="text" defaultValue="Nom" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none" readOnly={true}/>
                </div>

                <div className="md:col-span-2"> <label className="block text-sm font-medium text-gray-700 mb-2">Adresse mail</label>
                    <input type="email" defaultValue="user@exemple.com" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none" contentEditable={false}/>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                    <input type="tel" placeholder="+33 6..." className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"/>
                </div>
                
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Date de naissance</label>
                    <input type="date" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:outline-none"/>
                </div>

                </div>

                <div className="mt-8 flex justify-end gap-4">
                <button type="button" className="px-6 py-2 text-gray-600 hover:text-gray-800 font-medium">Annuler</button>
                <button type="submit" className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 font-medium transition shadow-md">
                    Enregistrer les modifications
                </button>
                </div>
            </form>
        </div>
    )
}