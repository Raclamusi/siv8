//-----------------------------------------------
//
//	This file is part of the Siv3D Engine.
//
//	Copyright (c) 2008-2026 Ryo Suzuki
//	Copyright (c) 2016-2026 OpenSiv3D Project
//
//	Licensed under the MIT License.
//
//-----------------------------------------------

# pragma once
# include <Siv3D/Pentablet/IPentablet.hpp>

namespace s3d
{
	class CPentablet final : public ISiv3DPentablet
	{
	public:

		~CPentablet() override;

		void initLibrary() override;

		void resetDevice() override;

		void update() override;

		void onProximity(bool inProximity, const Optional<bool>& isPen) override;

		void onPenMove(double normalPressure, double tangentialPressure, double tiltX, double tiltY) override;

		bool isAvailable() override;

		bool isConnected() override;

		const String& getName() override;

		const PenCapabilities& getCapabilities() override;

		const PenState& getState() override;

	private:

		bool m_initialized = false;
	};
}
